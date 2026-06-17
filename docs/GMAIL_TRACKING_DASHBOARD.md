# Gmail EDM Tracking Setup

This fork already includes the core EDM tracking flow:

- SMTP relay configuration for providers including Gmail.
- Campaign-level `track_open` and `track_click` switches.
- `/pmta/*` tracking URLs for open pixels and click redirects.
- `mailstat_opened` and `mailstat_clicked` tables for engagement events.
- Campaign analytics pages that show open rate and click rate.

## Configure Gmail SMTP

In the UI, open SMTP relay management and add a Gmail relay.

Use these settings:

```text
SMTP server: smtp.gmail.com
SMTP port: 587
Username: your full Gmail address
Password: Google App Password
Auth method: LOGIN
Skip TLS verification: Don't skip
```

Gmail usually rejects normal account passwords. Enable 2-Step Verification in the
Google account, then create an App Password and paste that value into the SMTP
password field.

After saving the relay, use "Test Connection" before sending a campaign.

For Gmail relays, use "Test IMAP" as well. The test connects to
`imap.gmail.com:993` over TLS, logs in with the Gmail address and Google App
Password, selects INBOX, and returns the mailbox message count.

Use "Preview INBOX" to fetch the latest Gmail INBOX headers. This confirms that
the system can read incoming replies, bounces, and unsubscribe requests through
IMAP before a campaign launch.

## Enable Open And Click Tracking

When creating a campaign or API mail template, keep these switches enabled:

```text
Track Open: on
Track Click: on
```

The mail sending pipeline rewrites the outgoing HTML:

- Open tracking adds a 1x1 image that points to `/pmta/{encrypted}`.
- Click tracking rewrites links to `/pmta/{encrypted}` redirect URLs.

When a recipient opens the message or clicks a link, BillionMail records events
in `mailstat_opened` and `mailstat_clicked`.

## View Metrics

Open the campaign analytics page from the campaign list. The page uses:

```text
GET /batch_mail/task/stat_chart
```

It displays:

- delivery rate
- open rate
- click rate
- click-to-open rate
- bounce rate
- provider breakdown
- send/open/click/bounce trend charts

API mail templates also have overview stats through:

```text
GET /batch_mail/api/overview_stats
```

## Metrics

The dashboard treats each `postfix_message_id` as a unique message.

```text
open_rate = unique_opened / delivered
click_rate = unique_clicked / delivered
click_to_open_rate = unique_clicked / unique_opened
```

Open rates can be affected by image proxying, Apple Mail Privacy Protection, and
mail security scanners. Click rate is usually a stronger signal for campaign
engagement, while click-to-open rate helps show how persuasive the email content
was after recipients opened it.
