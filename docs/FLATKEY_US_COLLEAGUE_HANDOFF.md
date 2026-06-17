# Flatkey US Send Handoff

Hi team,

The Flatkey email blast is ready for review and scheduling.

## Campaign

```text
Subject: Cut your AI token bill by 40%
CTA: https://flatkey.ai/keys?utm_source=newsletter&utm_medium=email&utm_campaign=us
Target send window: 8:00 AM - 10:00 AM US Eastern Time
Recommended scheduled time: 9:00 AM America/New_York
```

## Assets

```text
HTML template: docs/flatkey_email_template.html
Plain text copy: docs/FLATKEY_EMAIL_PLAIN_TEXT.txt
Hero image: docs/assets/flatkey-email-hero.png
Recipient import guide: docs/FLATKEY_RECIPIENT_IMPORT_GUIDE.md
QA checklist: docs/FLATKEY_CAMPAIGN_QA_CHECKLIST.md
```

## Setup Checks

- Gmail SMTP relay connection test passes.
- Gmail App Password is used instead of the normal Gmail password.
- Recipient CSV is imported into a dedicated Flatkey campaign group.
- Hero image is uploaded and `{{hero_image_url}}` is replaced with the hosted URL.
- `Track Open` is enabled.
- `Track Click` is enabled.
- A test email is sent and the CTA link is verified.
- The test email contains `/pmta/` tracking URLs after sending.

## After Send

Review:

- delivered count
- open rate
- click rate
- click-to-open rate
- bounces
- replies and unsubscribes from Gmail IMAP preview
