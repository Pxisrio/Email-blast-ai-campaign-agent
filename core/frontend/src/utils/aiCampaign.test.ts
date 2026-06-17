import { describe, expect, it } from 'vitest'
import {
	buildPreflightChecks,
	buildAutomationInputs,
	getRecipientGreetingName,
	parseRecipientCsv,
	personalizeBody,
	selectBestGmailRelay,
} from './aiCampaign'

describe('aiCampaign utils', () => {
	it('parses recipient CSV rows', () => {
		const recipients = parseRecipientCsv('email,first_name\nalex@example.com,Alex\nsam@example.com,Sam')

		expect(recipients).toEqual([
			expect.objectContaining({ email: 'alex@example.com', first_name: 'Alex' }),
			expect.objectContaining({ email: 'sam@example.com', first_name: 'Sam' }),
		])
	})

	it('ignores invalid recipient emails', () => {
		const recipients = parseRecipientCsv('email,first_name\nbad,Nope\nvalid@example.com,Valid')

		expect(recipients).toHaveLength(1)
		expect(recipients[0].email).toBe('valid@example.com')
	})

	it('falls back to there when first_name is empty', () => {
		expect(getRecipientGreetingName({ first_name: '' })).toBe('there')
		expect(getRecipientGreetingName({ first_name: '  Alex  ' })).toBe('Alex')
	})

	it('personalizes the body with first_name', () => {
		const body = personalizeBody('Hi {{first_name}},\nTry Flatkey here.', { first_name: 'Alex' })

		expect(body).toContain('Hi Alex,')
	})

	it('builds passing preflight checks for a ready draft', () => {
		const checks = buildPreflightChecks({
			senderEmail: 'sender@gmail.com',
			subject: 'Cut your AI token bill by 40%',
			body: 'Hi {{first_name}},',
			ctaUrl: 'https://flatkey.ai/keys',
			recipients: parseRecipientCsv('email,first_name\nalex@example.com,Alex'),
			timezone: 'America/New_York',
			trackOpen: true,
			trackClick: true,
		})

		expect(checks.every(check => check.passed)).toBe(true)
	})

	it('fails preflight checks for missing required campaign fields', () => {
		const checks = buildPreflightChecks({
			senderEmail: '',
			subject: '',
			body: '',
			ctaUrl: 'flatkey.ai',
			recipients: [],
			timezone: 'Asia/Shanghai',
			trackOpen: false,
			trackClick: false,
		})

		expect(checks.filter(check => !check.passed).map(check => check.key)).toEqual([
			'sender',
			'subject',
			'cta',
			'recipients',
			'personalization',
			'open_tracking',
			'click_tracking',
			'timezone',
		])
	})

	it('builds backend automation inputs for group, subscribers, template, and task', () => {
		const recipients = parseRecipientCsv('email,first_name\nalex@example.com,Alex\nlee@example.com,')
		const inputs = buildAutomationInputs({
			campaignName: 'Flatkey US Campaign',
			senderEmail: 'sender@gmail.com',
			subject: 'Cut your AI token bill by 40%',
			body: 'Hi {{first_name}},\nTry Flatkey here.',
			ctaUrl: 'https://flatkey.ai/keys',
			recipients,
			sendAt: 1767196800000,
			trackOpen: true,
			trackClick: true,
		}, {
			groupId: 12,
			templateId: 34,
		})

		expect(inputs.group).toEqual({
			create_type: 1,
			name: 'Flatkey US Campaign',
			description: 'Created by AI Campaign Agent',
			double_optin: 0,
		})
		expect(inputs.subscribers).toEqual({
			group_ids: [12],
			file_data: '',
			file_type: '',
			contacts: 'email,attributes\nalex@example.com,"{""first_name"":""Alex""}"\nlee@example.com,"{""first_name"":""there""}"',
			import_type: 2,
			overwrite: 0,
			default_active: 1,
			status: 1,
		})
		expect(inputs.template.html_content).toContain('Hi {{.Subscriber.first_name}},')
		expect(inputs.template.html_content).toContain('<a href="https://flatkey.ai/keys">here</a>')
		expect(inputs.task).toEqual(expect.objectContaining({
			track_open: 1,
			track_click: 1,
			addresser: 'sender@gmail.com',
			full_name: 'sender',
			subject: 'Cut your AI token bill by 40%',
			group_id: 12,
			template_id: 34,
			start_time: 1767196800,
		}))
	})

	it('selects an active Gmail relay before inactive or non-Gmail relays', () => {
		const relay = selectBestGmailRelay([
			{
				id: 1,
				rtype: 'sendgrid',
				relay_host: 'smtp.sendgrid.net',
				auth_user: 'apikey',
				auth_password: 'secret',
				active: 1,
			},
			{
				id: 2,
				rtype: 'gmail',
				relay_host: 'smtp.gmail.com',
				auth_user: 'paused@gmail.com',
				auth_password: 'secret',
				active: 0,
			},
			{
				id: 3,
				rtype: 'gmail',
				relay_host: 'smtp.gmail.com',
				auth_user: 'healthy@gmail.com',
				auth_password: 'secret',
				active: 1,
			},
		])

		expect(relay?.auth_user).toBe('healthy@gmail.com')
	})

	it('returns null when no usable Gmail relay has credentials', () => {
		const relay = selectBestGmailRelay([
			{
				id: 1,
				rtype: 'gmail',
				relay_host: 'smtp.gmail.com',
				auth_user: '',
				auth_password: 'secret',
				active: 1,
			},
		])

		expect(relay).toBeNull()
	})
})
