# AI Campaign Agent Design

## Goal

Add a one-page campaign workflow that lets an operator provide the send time, sender, message, CTA link, and recipient CSV, then prepare an email campaign with first-name personalization, tracking enabled, and a preflight checklist.

## Scope

This first version is an MVP frontend automation layer. It does not replace the existing Email-blast SMTP, contacts, template, task, tracking, or analytics systems. It packages the required operator steps into one page and produces a validated campaign draft that can be run through the existing sending workflow.

## User Flow

1. Operator opens `AI Campaign`.
2. Operator enters campaign name, sender Gmail, send time, subject, body, CTA link, and recipient CSV text.
3. The page parses recipients and previews personalized greetings.
4. The page runs preflight checks for Gmail configuration, CSV shape, first-name fallback, CTA link, tracking switches, and America/New_York timing.
5. Once checks pass, the page shows a ready-to-send summary and the expected metrics to monitor: open rate, CTR, click-to-open rate, login conversions, and register conversions.

## Data Rules

- CSV must include `email`.
- `first_name` is recommended.
- Empty `first_name` falls back to `there`.
- Subject and CTA link are required.
- Open and click tracking are enabled by default.
- Timezone defaults to `America/New_York`.

## Architecture

- `src/utils/aiCampaign.ts` holds pure functions for parsing CSV rows, applying first-name fallback, personalizing body text, and producing preflight results.
- `src/views/ai-campaign/index.vue` renders the one-page workflow.
- `src/router/modules/ai-campaign.ts` exposes the page in the sidebar.

## Future Backend Integration

The next iteration should replace the final manual summary with an API call that creates the contact group, template, scheduled task, and tracking-enabled campaign automatically.
