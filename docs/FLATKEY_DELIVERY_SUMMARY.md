# Flatkey Delivery Summary

This work prepares BillionMail for the Flatkey email blast requirements.

## Covered Requirements

- GitHub fork-based development in `Pxisrio/Email-blast`.
- Gmail SMTP relay setup guidance.
- Gmail App Password guidance.
- Campaign open tracking through BillionMail `Track Open`.
- Campaign click tracking through BillionMail `Track Click`.
- Campaign analytics review through the existing analytics dashboard.
- Click-to-open review after the statistics update is available.
- United States morning scheduling helper in the campaign editor.
- English email subject and body.
- CTA link with newsletter UTM parameters.
- Recipient import guide for the provided spreadsheet.
- QA checklist before launch.

## Main Files

```text
core/frontend/src/views/smtp/components/SmtpForm.vue
core/frontend/src/views/market/task/edit.vue
docs/FLATKEY_EMAIL_BLAST_RUNBOOK.md
docs/FLATKEY_CAMPAIGN_QA_CHECKLIST.md
docs/FLATKEY_RECIPIENT_IMPORT_GUIDE.md
docs/GMAIL_TRACKING_DASHBOARD.md
docs/flatkey_email_template.html
docs/FLATKEY_EMAIL_PLAIN_TEXT.txt
docs/FLATKEY_US_COLLEAGUE_HANDOFF.md
docs/assets/flatkey-email-hero.png
data/flatkey_recipients_example.csv
```

## Operator Flow

1. Import the cleaned recipient CSV into a dedicated contact group.
2. Add the Gmail SMTP relay and test the connection.
3. Create the Flatkey email template from `docs/flatkey_email_template.html`.
4. Create a campaign using the imported contact group.
5. Keep `Track Open` and `Track Click` enabled.
6. Use `US morning` to schedule the next 9:00 AM America/New_York send time.
7. Send a test email and verify rendered content, image, CTA, and `/pmta/` links.
8. Launch the campaign.
9. Review open rate, click rate, and click-to-open rate in analytics.
10. Use Gmail IMAP preview for reply, bounce, and unsubscribe intake once verified.

## Verification Performed

```text
i18n JSON parse: passed
targeted ESLint on edited frontend files: passed
diff --check on non-conflict docs/frontend files: passed
```

## Coordination Notes

Avoid mixing these docs/UI-support changes with in-progress changes to:

```text
relay IMAP controller/service files
batch_mail statistics services
overview analytics charts
click_to_open_rate chart work
```
