package relay

import "testing"

func TestQuoteImapString(t *testing.T) {
	got := quoteImapString(`user"name\test@gmail.com`)
	want := `"user\"name\\test@gmail.com"`
	if got != want {
		t.Fatalf("quoteImapString() = %q, want %q", got, want)
	}
}

func TestParseExistsCount(t *testing.T) {
	lines := []string{
		"* FLAGS (\\Answered \\Flagged \\Draft \\Deleted \\Seen)",
		"* 42 EXISTS",
		"A002 OK [READ-WRITE] INBOX selected",
	}
	if got := parseExistsCount(lines); got != 42 {
		t.Fatalf("parseExistsCount() = %d, want 42", got)
	}
}

func TestTaggedResponseOK(t *testing.T) {
	if !taggedResponseOK([]string{"A001 OK LOGIN completed"}, "A001") {
		t.Fatal("expected tagged OK response")
	}
	if taggedResponseOK([]string{"A001 NO authentication failed"}, "A001") {
		t.Fatal("did not expect tagged NO response to be OK")
	}
}

func TestParseHeaderFetchLines(t *testing.T) {
	lines := []string{
		"* 41 FETCH (BODY[HEADER.FIELDS (FROM SUBJECT DATE)] {96}",
		"Date: Tue, 16 Jun 2026 10:00:00 +0000",
		"From: Sender <sender@example.com>",
		"Subject: Hello from Gmail",
		")",
		"* 42 FETCH (BODY[HEADER.FIELDS (FROM SUBJECT DATE)] {84}",
		"From: Other <other@example.com>",
		"Subject: Follow up",
		"Date: Tue, 16 Jun 2026 10:05:00 +0000",
		")",
		"A003 OK FETCH completed",
	}

	messages := parseHeaderFetchLines(lines)
	if len(messages) != 2 {
		t.Fatalf("len(messages) = %d, want 2", len(messages))
	}
	if messages[0].Seq != 41 || messages[0].From != "Sender <sender@example.com>" || messages[0].Subject != "Hello from Gmail" {
		t.Fatalf("unexpected first message: %#v", messages[0])
	}
	if messages[1].Seq != 42 || messages[1].Date == "" {
		t.Fatalf("unexpected second message: %#v", messages[1])
	}
}
