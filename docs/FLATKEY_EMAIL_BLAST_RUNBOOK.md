# Flatkey Email Blast Runbook

## Goal

Send the Flatkey email blast with Gmail SMTP, keep open and click tracking
enabled, and review campaign performance in the analytics dashboard.

The requested Chinese phrase should be written in English as:

```text
New user registration xxxx
```

## Email Content

Ready-to-paste HTML template:

```text
docs/flatkey_email_template.html
```

Plain text fallback:

```text
docs/FLATKEY_EMAIL_PLAIN_TEXT.txt
```

Hero image asset:

```text
docs/assets/flatkey-email-hero.png
```

Upload the hero image in BillionMail or your image host, then replace
`{{hero_image_url}}` in the HTML template with the hosted image URL.

Subject:

```text
Cut your AI token bill by 40%
```

Body:

```html
<p>Hi {{first_name}},</p>

<p>If your team is using AI in production, you may be overpaying for the same LLM calls.</p>

<p>For example, GPT-5.5 is $3 input / $18 output per 1M tokens on Flatkey, compared with $5 input / $30 output elsewhere.</p>

<p>Same model. Same tokens. 40% lower cost.</p>

<p>Flatkey gives AI builders one compatible API to access GPT, Claude, and 200+ models. Just change one base_url and keep your existing stack.</p>

<p>You can try Flatkey here:</p>

<p><a href="https://flatkey.ai/keys?utm_source=newsletter&utm_medium=email&utm_campaign=us">Create your API key</a></p>

<p>Best,<br />Flatkey team</p>
```

Keep the CTA link as a normal `<a>` tag; BillionMail rewrites it for click
tracking when `Track Click` is enabled.

## Send Time

Schedule for United States morning hours:

```text
Recommended window: 8:00 AM - 10:00 AM US Eastern Time
```

If the operator is in China time, this is usually evening China time during US
daylight saving time. Confirm the exact date before scheduling.

In the campaign editor, use the `US morning` button next to the send-time picker
to set the next 9:00 AM America/New_York send time.

## Gmail SMTP

In SMTP relay management, add a Gmail relay:

```text
SMTP server: smtp.gmail.com
SMTP port: 587
Username: full Gmail address
Password: Google App Password
Auth method: LOGIN
Skip TLS verification: Don't skip
```

Use the SMTP "Test Connection" button before launching the campaign. For Gmail,
also use "Test IMAP" to verify that the same Gmail address and App Password can
log in to `imap.gmail.com:993` and select INBOX.

## Tracking

In the campaign form, keep both switches enabled:

```text
Track Open: on
Track Click: on
```

BillionMail will add a `/pmta/*` open pixel and rewrite links to `/pmta/*`
redirect URLs. Events are stored in:

```text
mailstat_opened
mailstat_clicked
```

## Gmail IMAP

```text
IMAP server: imap.gmail.com
IMAP port: 993
Username: full Gmail address
Password: Google App Password
TLS: enabled
```

The SMTP relay form includes Gmail-only "Test IMAP" and "Preview INBOX" buttons.
"Test IMAP" performs an IMAP over TLS login, selects INBOX, and returns the
message count. "Preview INBOX" fetches the latest message headers so operators
can verify that replies, bounces, and unsubscribe messages can be read. These
actions do not store any IMAP password.

## QA

Before launch, run through:

```text
docs/FLATKEY_CAMPAIGN_QA_CHECKLIST.md
```

For recipient import preparation, use:

```text
docs/FLATKEY_RECIPIENT_IMPORT_GUIDE.md
data/flatkey_recipients_example.csv
```

For handoff to US reviewers/operators, use:

```text
docs/FLATKEY_US_COLLEAGUE_HANDOFF.md
```
