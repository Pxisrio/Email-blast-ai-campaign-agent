package relay

import (
	"bufio"
	"crypto/tls"
	"errors"
	"fmt"
	"net"
	"strconv"
	"strings"
	"time"

	"billionmail-core/internal/service/public"
)

type ImapConnectionTestResult struct {
	Success        bool
	Message        string
	ServerInfo     string
	AuthStatus     string
	Mailbox        string
	MessageCount   int
	ConnectionTime int64
}

type ImapMessagePreview struct {
	Seq     int
	From    string
	Subject string
	Date    string
}

type ImapInboxPreviewResult struct {
	Success      bool
	Message      string
	Mailbox      string
	MessageCount int
	Messages     []ImapMessagePreview
}

func TestImapConnection(host, port, user, password string) *ImapConnectionTestResult {
	result := &ImapConnectionTestResult{}
	startTime := time.Now()

	session, err := openImapInbox(host, port, user, password)
	if err != nil {
		result.Message = err.Error()
		return result
	}
	defer session.close()

	result.ConnectionTime = time.Since(startTime).Milliseconds()
	result.ServerInfo = session.serverInfo
	result.AuthStatus = "Authentication succeeded."
	result.Mailbox = "INBOX"
	result.MessageCount = session.messageCount
	result.Success = true
	result.Message = "IMAP connection test succeeded."

	return result
}

func PreviewImapInbox(host, port, user, password string, limit int) *ImapInboxPreviewResult {
	result := &ImapInboxPreviewResult{}
	if limit <= 0 || limit > 10 {
		limit = 5
	}

	session, err := openImapInbox(host, port, user, password)
	if err != nil {
		result.Message = err.Error()
		return result
	}
	defer session.close()

	result.Mailbox = "INBOX"
	result.MessageCount = session.messageCount
	result.Messages = session.fetchRecentHeaders(limit)
	result.Success = true
	result.Message = "IMAP INBOX preview succeeded."
	return result
}

type imapSession struct {
	conn         net.Conn
	reader       *bufio.Reader
	serverInfo   string
	messageCount int
}

func openImapInbox(host, port, user, password string) (*imapSession, error) {
	host = strings.TrimSpace(host)
	port = strings.TrimSpace(port)
	user = strings.TrimSpace(user)
	password = strings.TrimSpace(password)

	if host == "" || port == "" {
		return nil, errors.New(public.Lang("IMAP host and port are required."))
	}
	if user == "" || password == "" {
		return nil, errors.New(public.Lang("IMAP username and password are required."))
	}

	conn, err := tls.DialWithDialer(&net.Dialer{Timeout: 10 * time.Second}, "tcp", net.JoinHostPort(host, port), &tls.Config{
		ServerName: host,
		MinVersion: tls.VersionTLS12,
	})
	if err != nil {
		return nil, errors.New(public.Lang("IMAP connection failed: {}", err.Error()))
	}
	_ = conn.SetDeadline(time.Now().Add(20 * time.Second))

	reader := bufio.NewReader(conn)

	greeting, err := reader.ReadString('\n')
	if err != nil {
		_ = conn.Close()
		return nil, errors.New(public.Lang("Failed to read IMAP greeting: {}", err.Error()))
	}
	serverInfo := strings.TrimSpace(greeting)

	if err := writeImapCommand(conn, "A001 LOGIN %s %s", quoteImapString(user), quoteImapString(password)); err != nil {
		_ = conn.Close()
		return nil, errors.New(public.Lang("Failed to send IMAP login command: {}", err.Error()))
	}
	loginLines, err := readImapTaggedResponse(reader, "A001")
	if err != nil {
		_ = conn.Close()
		return nil, errors.New(public.Lang("IMAP login failed: {}", err.Error()))
	}
	if !taggedResponseOK(loginLines, "A001") {
		_ = conn.Close()
		return nil, errors.New(public.Lang("IMAP authentication failed."))
	}

	if err := writeImapCommand(conn, "A002 SELECT INBOX"); err != nil {
		_ = conn.Close()
		return nil, errors.New(public.Lang("Failed to select IMAP inbox: {}", err.Error()))
	}
	selectLines, err := readImapTaggedResponse(reader, "A002")
	if err != nil {
		_ = conn.Close()
		return nil, errors.New(public.Lang("Failed to select IMAP inbox: {}", err.Error()))
	}
	if !taggedResponseOK(selectLines, "A002") {
		_ = conn.Close()
		return nil, errors.New(public.Lang("IMAP INBOX selection failed."))
	}

	return &imapSession{
		conn:         conn,
		reader:       reader,
		serverInfo:   serverInfo,
		messageCount: parseExistsCount(selectLines),
	}, nil
}

func (s *imapSession) close() {
	_ = writeImapCommand(s.conn, "A004 LOGOUT")
	_ = s.conn.Close()
}

func (s *imapSession) fetchRecentHeaders(limit int) []ImapMessagePreview {
	if s.messageCount == 0 {
		return []ImapMessagePreview{}
	}

	start := s.messageCount - limit + 1
	if start < 1 {
		start = 1
	}

	if err := writeImapCommand(s.conn, "A003 FETCH %d:%d (BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE)])", start, s.messageCount); err != nil {
		return []ImapMessagePreview{}
	}
	lines, err := readImapTaggedResponse(s.reader, "A003")
	if err != nil {
		return []ImapMessagePreview{}
	}

	return parseHeaderFetchLines(lines)
}

func writeImapCommand(conn net.Conn, format string, args ...interface{}) error {
	_, err := fmt.Fprintf(conn, format+"\r\n", args...)
	return err
}

func readImapTaggedResponse(reader *bufio.Reader, tag string) ([]string, error) {
	lines := make([]string, 0, 4)
	for {
		line, err := reader.ReadString('\n')
		if err != nil {
			return lines, err
		}
		line = strings.TrimSpace(line)
		lines = append(lines, line)
		if strings.HasPrefix(line, tag+" ") {
			return lines, nil
		}
	}
}

func taggedResponseOK(lines []string, tag string) bool {
	for _, line := range lines {
		if strings.HasPrefix(line, tag+" OK") {
			return true
		}
	}
	return false
}

func parseExistsCount(lines []string) int {
	for _, line := range lines {
		parts := strings.Fields(line)
		if len(parts) == 3 && parts[0] == "*" && strings.EqualFold(parts[2], "EXISTS") {
			count, _ := strconv.Atoi(parts[1])
			return count
		}
	}
	return 0
}

func parseHeaderFetchLines(lines []string) []ImapMessagePreview {
	messages := make([]ImapMessagePreview, 0)
	current := ImapMessagePreview{}

	for _, line := range lines {
		if strings.HasPrefix(line, "* ") && strings.Contains(line, " FETCH ") {
			if current.Seq > 0 {
				messages = append(messages, current)
			}
			current = ImapMessagePreview{Seq: parseFetchSeq(line)}
			continue
		}

		lower := strings.ToLower(line)
		switch {
		case strings.HasPrefix(lower, "from:"):
			current.From = strings.TrimSpace(line[len("from:"):])
		case strings.HasPrefix(lower, "subject:"):
			current.Subject = strings.TrimSpace(line[len("subject:"):])
		case strings.HasPrefix(lower, "date:"):
			current.Date = strings.TrimSpace(line[len("date:"):])
		}
	}

	if current.Seq > 0 {
		messages = append(messages, current)
	}
	return messages
}

func parseFetchSeq(line string) int {
	parts := strings.Fields(line)
	if len(parts) < 2 || parts[0] != "*" {
		return 0
	}
	seq, _ := strconv.Atoi(parts[1])
	return seq
}

func quoteImapString(value string) string {
	value = strings.ReplaceAll(value, "\\", "\\\\")
	value = strings.ReplaceAll(value, "\"", "\\\"")
	return "\"" + value + "\""
}
