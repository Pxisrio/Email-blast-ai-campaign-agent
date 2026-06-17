export interface CampaignRecipient {
	email: string
	first_name: string
	raw: Record<string, string>
}

export interface CampaignDraft {
	senderEmail: string
	subject: string
	body: string
	ctaUrl: string
	recipients: CampaignRecipient[]
	timezone: string
	trackOpen: boolean
	trackClick: boolean
}

export interface PreflightCheck {
	key: string
	label: string
	passed: boolean
	detail: string
}

const DEFAULT_GREETING_NAME = 'there'

export interface CampaignAutomationDraft {
	campaignName: string
	senderEmail: string
	subject: string
	body: string
	ctaUrl: string
	recipients: CampaignRecipient[]
	sendAt: number
	trackOpen: boolean
	trackClick: boolean
}

export interface CampaignAutomationIds {
	groupId?: number
	templateId?: number
}

export interface GmailRelayCandidate {
	id: number
	rtype?: string
	relay_host?: string
	relay_port?: number | string
	sender_domains?: string[]
	auth_user: string
	auth_password: string
	active?: number
}

export const selectBestGmailRelay = (relays: GmailRelayCandidate[]) => {
	return relays.find(relay => {
		const isGmail =
			relay.rtype === 'gmail' ||
			relay.relay_host?.toLowerCase() === 'smtp.gmail.com' ||
			relay.auth_user.toLowerCase().endsWith('@gmail.com')
		return isGmail && relay.active !== 0 && Boolean(relay.auth_user) && Boolean(relay.auth_password)
	}) ?? null
}

const splitCsvLine = (line: string) => {
	const cells: string[] = []
	let current = ''
	let quoted = false

	for (let index = 0; index < line.length; index += 1) {
		const char = line[index]
		const next = line[index + 1]

		if (char === '"' && quoted && next === '"') {
			current += '"'
			index += 1
		} else if (char === '"') {
			quoted = !quoted
		} else if (char === ',' && !quoted) {
			cells.push(current.trim())
			current = ''
		} else {
			current += char
		}
	}

	cells.push(current.trim())
	return cells
}

export const parseRecipientCsv = (csvText: string): CampaignRecipient[] => {
	const lines = csvText
		.split(/\r?\n/)
		.map(line => line.trim())
		.filter(Boolean)

	if (lines.length < 2) return []

	const headers = splitCsvLine(lines[0]).map(header => header.trim())
	const emailIndex = headers.findIndex(header => header.toLowerCase() === 'email')
	if (emailIndex === -1) return []

	return lines
		.slice(1)
		.map(line => {
			const cells = splitCsvLine(line)
			const raw = headers.reduce<Record<string, string>>((acc, header, index) => {
				acc[header] = cells[index]?.trim() ?? ''
				return acc
			}, {})

			return {
				email: raw.email || raw.Email || cells[emailIndex]?.trim() || '',
				first_name: raw.first_name || raw.firstName || raw['First Name'] || '',
				raw,
			}
		})
		.filter(recipient => /.+@.+\..+/.test(recipient.email))
}

export const getRecipientGreetingName = (recipient: Pick<CampaignRecipient, 'first_name'>) => {
	const name = recipient.first_name.trim()
	return name || DEFAULT_GREETING_NAME
}

export const personalizeBody = (body: string, recipient: Pick<CampaignRecipient, 'first_name'>) => {
	return body.replace(/\{\{\s*first_name\s*\}\}/gi, getRecipientGreetingName(recipient))
}

export const buildPreflightChecks = (draft: CampaignDraft): PreflightCheck[] => {
	const hasFirstNameColumn = draft.recipients.some(recipient => recipient.first_name.trim())

	return [
		{
			key: 'sender',
			label: 'Gmail sender',
			passed: /.+@.+\..+/.test(draft.senderEmail),
			detail: draft.senderEmail || 'Add a Gmail sender before sending.',
		},
		{
			key: 'subject',
			label: 'Subject',
			passed: draft.subject.trim().length > 0,
			detail: draft.subject || 'Add a subject line.',
		},
		{
			key: 'cta',
			label: 'CTA link',
			passed: /^https?:\/\//i.test(draft.ctaUrl),
			detail: draft.ctaUrl || 'Add an http or https CTA link.',
		},
		{
			key: 'recipients',
			label: 'Recipient CSV',
			passed: draft.recipients.length > 0,
			detail: `${draft.recipients.length} valid recipient${draft.recipients.length === 1 ? '' : 's'} parsed.`,
		},
		{
			key: 'personalization',
			label: 'First-name personalization',
			passed: draft.body.includes('{{first_name}}') || hasFirstNameColumn,
			detail: hasFirstNameColumn
				? 'first_name values found; empty names will use "there".'
				: 'Add first_name values or keep the default fallback greeting.',
		},
		{
			key: 'open_tracking',
			label: 'Open tracking',
			passed: draft.trackOpen,
			detail: draft.trackOpen ? 'Open tracking is enabled.' : 'Enable open tracking.',
		},
		{
			key: 'click_tracking',
			label: 'Click tracking',
			passed: draft.trackClick,
			detail: draft.trackClick ? 'Click tracking is enabled.' : 'Enable click tracking.',
		},
		{
			key: 'timezone',
			label: 'US time zone',
			passed: draft.timezone === 'America/New_York',
			detail: draft.timezone,
		},
	]
}

const escapeCsvCell = (value: string) => `"${value.replaceAll('"', '""')}"`

const escapeHtml = (value: string) =>
	value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;')

export const convertBodyToEmailHtml = (body: string, ctaUrl: string) => {
	const withTemplateVariable = body.replace(/\{\{\s*first_name\s*\}\}/gi, '{{.Subscriber.first_name}}')
	const escapedLines = withTemplateVariable.split(/\r?\n/).map(line => escapeHtml(line))
	const linkedLines = escapedLines.map(line =>
		line.replace(/\bhere\b/g, `<a href="${escapeHtml(ctaUrl)}">here</a>`)
	)
	return linkedLines.map(line => `<p>${line || '&nbsp;'}</p>`).join('\n')
}

export const buildContactsImportCsv = (recipients: CampaignRecipient[]) => {
	const rows = recipients.map(recipient => {
		const firstName = getRecipientGreetingName(recipient)
		const attributes = JSON.stringify({ first_name: firstName })
		return `${recipient.email},${escapeCsvCell(attributes)}`
	})
	return ['email,attributes', ...rows].join('\n')
}

export const buildAutomationInputs = (draft: CampaignAutomationDraft, ids: CampaignAutomationIds = {}) => {
	const senderName = draft.senderEmail.split('@')[0] || draft.senderEmail

	return {
		group: {
			create_type: 1,
			name: draft.campaignName,
			description: 'Created by AI Campaign Agent',
			double_optin: 0,
		},
		subscribers: {
			group_ids: [ids.groupId || 0],
			file_data: '',
			file_type: '',
			contacts: buildContactsImportCsv(draft.recipients),
			import_type: 2,
			overwrite: 0,
			default_active: 1,
			status: 1,
		},
		template: {
			temp_name: draft.campaignName,
			add_type: 2,
			html_content: convertBodyToEmailHtml(draft.body, draft.ctaUrl),
			drag_data: '',
		},
		task: {
			track_open: draft.trackOpen ? 1 : 0,
			track_click: draft.trackClick ? 1 : 0,
			addresser: draft.senderEmail,
			full_name: senderName,
			subject: draft.subject,
			group_id: ids.groupId || 0,
			template_id: ids.templateId || 0,
			is_record: 1,
			warmup: 0,
			unsubscribe: 1,
			threads: 0,
			start_time: Math.floor(draft.sendAt / 1000),
			remark: 'Created by AI Campaign Agent',
			tag_ids: [],
			tag_logic: 'OR',
		},
	}
}
