package relay

import (
	"context"

	"billionmail-core/api/relay/v1"
	"billionmail-core/internal/service/public"
	"billionmail-core/internal/service/relay"

	"github.com/gogf/gf/v2/errors/gerror"
)

func (c *ControllerV1) PreviewImapInbox(ctx context.Context, req *v1.PreviewImapInboxReq) (res *v1.PreviewImapInboxRes, err error) {
	res = &v1.PreviewImapInboxRes{}

	result := relay.PreviewImapInbox(
		req.ImapHost,
		req.ImapPort,
		req.AuthUser,
		req.AuthPassword,
		req.Limit,
	)

	if !result.Success {
		res.SetError(gerror.New(public.LangCtx(ctx, result.Message)))
		return res, nil
	}

	res.Data.Mailbox = result.Mailbox
	res.Data.MessageCount = result.MessageCount
	res.Data.Messages = make([]v1.ImapMessagePreview, 0, len(result.Messages))
	for _, message := range result.Messages {
		res.Data.Messages = append(res.Data.Messages, v1.ImapMessagePreview{
			Seq:     message.Seq,
			From:    message.From,
			Subject: message.Subject,
			Date:    message.Date,
		})
	}

	res.SetSuccess(public.LangCtx(ctx, "IMAP INBOX preview succeeded"))
	return res, nil
}
