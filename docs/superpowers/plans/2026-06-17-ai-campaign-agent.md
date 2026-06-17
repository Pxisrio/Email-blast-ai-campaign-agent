# AI Campaign Agent Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a one-page AI Campaign Agent MVP that prepares a Gmail-based EDM campaign with CSV personalization, preflight checks, and metric expectations.

**Architecture:** Add pure frontend utility functions for CSV parsing, first-name fallback, personalization, and preflight checks. Add a new Vue route and page that wraps the existing scattered campaign setup steps into one operator workflow.

**Tech Stack:** Vue 3, TypeScript, Naive UI, Vitest, existing Email-blast router.

---

### Task 1: Campaign Utility Functions

**Files:**
- Create: `core/frontend/src/utils/aiCampaign.ts`
- Create: `core/frontend/src/utils/aiCampaign.test.ts`

- [ ] Add `parseRecipientCsv` to parse CSV text with `email` and optional `first_name`.
- [ ] Add `getRecipientGreetingName` to return `first_name` or `there`.
- [ ] Add `personalizeBody` to replace `{{first_name}}`.
- [ ] Add `buildPreflightChecks` to validate sender, subject, CTA, recipients, tracking, and timezone.
- [ ] Add Vitest coverage for parsing, fallback, personalization, and preflight behavior.

### Task 2: Route

**Files:**
- Modify: `core/frontend/src/router/router.ts`
- Create: `core/frontend/src/router/modules/ai-campaign.ts`

- [ ] Add `AI Campaign` to the route sort list.
- [ ] Add a visible `/ai-campaign` route using the existing `Layout`.

### Task 3: One-Page UI

**Files:**
- Create: `core/frontend/src/views/ai-campaign/index.vue`

- [ ] Add form fields for campaign name, sender Gmail, send date/time, subject, body, CTA link, and recipient CSV.
- [ ] Add defaults for Flatkey subject, body, CTA, and `America/New_York`.
- [ ] Add computed recipient preview and metrics summary.
- [ ] Add a preflight button that displays pass/fail checks.
- [ ] Add a ready-to-send state only when all preflight checks pass.

### Task 4: Verification

**Files:**
- Run tests in `core/frontend`.

- [ ] Run `corepack pnpm test`.
- [ ] Confirm the AI Campaign tests pass.
- [ ] Check `git status` and summarize remaining unrelated changes.
