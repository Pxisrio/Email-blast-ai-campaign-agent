package relay

import (
	"context"
	"strconv"

	"billionmail-core/api/relay/v1"
	"billionmail-core/internal/consts"
	"billionmail-core/internal/service/public"
	"billionmail-core/internal/service/relay"

	"github.com/gogf/gf/v2/errors/gerror"
)

func (c *ControllerV1) TestImapConnection(ctx context.Context, req *v1.TestImapConnectionReq) (res *v1.TestImapConnectionRes, err error) {
	res = &v1.TestImapConnectionRes{}

	result := relay.TestImapConnection(
		req.ImapHost,
		req.ImapPort,
		req.AuthUser,
		req.AuthPassword,
	)

	if !result.Success {
		res.SetError(gerror.New(public.LangCtx(ctx, result.Message)))
		return res, nil
	}

	res.Data.ServerInfo = result.ServerInfo
	res.Data.AuthStatus = result.AuthStatus
	res.Data.Mailbox = result.Mailbox
	res.Data.MessageCount = result.MessageCount
	res.Data.ConnectionTime = result.ConnectionTime

	_ = public.WriteLog(ctx, public.LogParams{
		Type: consts.LOGTYPE.SMTP,
		Log:  "The IMAP connection test was successful :" + req.ImapHost + ":" + req.ImapPort + " messages=" + strconv.Itoa(result.MessageCount),
		Data: result,
	})

	res.SetSuccess(public.LangCtx(ctx, "The IMAP connection test was successful"))
	return res, nil
}
