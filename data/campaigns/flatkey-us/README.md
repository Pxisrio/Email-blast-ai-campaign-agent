# Flatkey US Email Campaign

Use this folder as the import package for the Flatkey U.S. Gmail campaign.

## Campaign

- Subject: `Cut your AI token bill by 40%`
- Timezone: `America/New_York`
- Send window: `08:00-10:00 America/New_York`
- Tracking: enable open tracking and click tracking
- Sender: designated warmed Gmail account

## Files

- `email.html`: HTML email body to paste/import into the email template editor.
- `email.txt`: plain text fallback.
- `recipients.example.csv`: required recipient list format.

## Import Steps

1. Configure Gmail SMTP relay.
2. Run SMTP connection test.
3. Run Gmail IMAP connection test.
4. Create or import the email template using `email.html`.
5. Import recipients with columns `email` and `first_name`.
6. Create a campaign using this subject and template.
7. Enable open tracking and click tracking.
8. Schedule for `08:00-10:00 America/New_York`.
9. Send one internal test email first.
10. Send a small pilot batch before sending the full list.

## Link

The `here` CTA uses:

```text
https://flatkey.ai/keys?utm_source=newsletter&utm_medium=email&utm_campaign=us
```

When click tracking is enabled, Email-blast redirects through `/pmta/...` and appends these attribution params to the landing page:

```text
bm_campaign_id
bm_message_id
bm_recipient_hash
```

The Flatkey registration/login page should preserve these params and call the Email-blast conversion endpoint after successful login or registration.

Example conversion call:

```bash
curl -X POST "https://YOUR_EMAIL_BLAST_DOMAIN/conversion" \
  -d "event_type=register" \
  -d "bm_campaign_id=123" \
  -d "bm_message_id=abc123" \
  -d "bm_recipient_hash=..." \
  -d "url=https://flatkey.ai/keys?utm_source=newsletter&utm_medium=email&utm_campaign=us"
```

Supported `event_type` values:

```text
login
register
```
