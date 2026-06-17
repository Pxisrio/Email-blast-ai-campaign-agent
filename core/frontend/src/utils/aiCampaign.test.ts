import { describe, expect, it } from 'vitest'
import {
	buildPreflightChecks,
	getRecipientGreetingName,
	parseRecipientCsv,
	personalizeBody,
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
})

