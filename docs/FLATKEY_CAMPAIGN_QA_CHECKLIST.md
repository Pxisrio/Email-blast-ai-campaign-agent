# Flatkey Campaign QA Checklist

Use this checklist before sending the campaign.

## Content

- Subject is `Cut your AI token bill by 40%`.
- Body is in English.
- `New user registration xxxx` appears in English.
- CTA link is `https://flatkey.ai/keys?utm_source=newsletter&utm_medium=email&utm_campaign=us`.
- Hero image `docs/assets/flatkey-email-hero.png` is uploaded and `{{hero_image_url}}` is replaced with the final hosted image URL.
- Test email renders correctly in Gmail desktop and mobile.

## Audience

- Recipient list is imported from the provided Flatkey Email Blast spreadsheet.
- Spreadsheet columns are mapped using `docs/FLATKEY_RECIPIENT_IMPORT_GUIDE.md`.
- `{{first_name}}` has a fallback or every recipient has a first name.
- Test send is sent to an internal reviewer before the full send.

## Sending

- Gmail SMTP relay test passes.
- Send time is scheduled for United States morning.
- Use the campaign editor `US morning` button to set the next 9:00 AM America/New_York send time.
- If the final target is a different US timezone, manually adjust before confirming.

## Tracking

- `Track Open` is enabled.
- `Track Click` is enabled.
- The test email contains `/pmta/` tracking URLs after send.
- The campaign analytics page shows open rate and click rate after test interactions.
- Click-to-open rate is verified after the statistics update runs.

## Receive Handling

- Gmail IMAP receive preview is verified from the SMTP relay form.
- Reply, bounce, and unsubscribe handling are reviewed before larger sends.
