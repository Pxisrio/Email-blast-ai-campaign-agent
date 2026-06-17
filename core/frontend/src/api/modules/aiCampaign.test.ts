import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockCreateGroup = vi.fn()
const mockImportSubscribers = vi.fn()
const mockAddTemplate = vi.fn()
const mockAddTask = vi.fn()
const mockSendTestEmail = vi.fn()
const mockGetSmtpList = vi.fn()
const mockTestSmtp = vi.fn()
const mockTestImap = vi.fn()

vi.mock('@/api/modules/contacts/group', () => ({
	createGroup: (...args: any[]) => mockCreateGroup(...args),
}))

vi.mock('@/api/modules/contacts/subscribers', () => ({
	importSubscribers: (...args: any[]) => mockImportSubscribers(...args),
}))

vi.mock('@/api/modules/market/template', () => ({
	addTemplate: (...args: any[]) => mockAddTemplate(...args),
}))

vi.mock('@/api/modules/market/task', () => ({
	addTask: (...args: any[]) => mockAddTask(...args),
	sendTestEmail: (...args: any[]) => mockSendTestEmail(...args),
}))

vi.mock('@/api/modules/smtp', () => ({
	getSmtpList: (...args: any[]) => mockGetSmtpList(...args),
	testSmtp: (...args: any[]) => mockTestSmtp(...args),
	testImap: (...args: any[]) => mockTestImap(...args),
}))

import { createAiCampaign, loadBestGmailRelay, sendAiCampaignTestEmail, verifyGmailRelay } from './aiCampaign'
import { parseRecipientCsv } from '@/utils/aiCampaign'

describe('aiCampaign API orchestration', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockCreateGroup.mockResolvedValue({ group_id: 12 })
		mockImportSubscribers.mockResolvedValue({ imported: 2 })
		mockAddTemplate.mockResolvedValue({ id: 34 })
		mockAddTask.mockResolvedValue({ task_id: 56 })
		mockSendTestEmail.mockResolvedValue({ success: true })
		mockGetSmtpList.mockResolvedValue({
			list: [
				{
					id: 9,
					rtype: 'gmail',
					relay_host: 'smtp.gmail.com',
					relay_port: '587',
					sender_domains: ['gmail.com'],
					auth_user: 'healthy@gmail.com',
					auth_password: 'app-password',
					active: 1,
				},
			],
		})
		mockTestSmtp.mockResolvedValue({ success: true })
		mockTestImap.mockResolvedValue({ success: true })
	})

	it('creates group, imports subscribers, creates template, then creates task', async () => {
		const result = await createAiCampaign({
			campaignName: 'Flatkey US Campaign',
			senderEmail: 'sender@gmail.com',
			subject: 'Cut your AI token bill by 40%',
			body: 'Hi {{first_name}},\nTry Flatkey here.',
			ctaUrl: 'https://flatkey.ai/keys',
			recipients: parseRecipientCsv('email,first_name\nalex@example.com,Alex\nlee@example.com,'),
			sendAt: 1767196800000,
			trackOpen: true,
			trackClick: true,
		})

		expect(mockCreateGroup).toHaveBeenCalledWith(expect.objectContaining({
			name: 'Flatkey US Campaign',
		}))
		expect(mockImportSubscribers).toHaveBeenCalledWith(expect.objectContaining({
			group_ids: [12],
			contacts: expect.stringContaining('alex@example.com'),
		}))
		expect(mockAddTemplate).toHaveBeenCalledWith(expect.objectContaining({
			temp_name: 'Flatkey US Campaign',
			html_content: expect.stringContaining('{{.Subscriber.first_name}}'),
		}))
		expect(mockAddTask).toHaveBeenCalledWith(expect.objectContaining({
			group_id: 12,
			template_id: 34,
			track_open: 1,
			track_click: 1,
		}))
		expect(result).toEqual({
			groupId: 12,
			templateId: 34,
			taskId: 56,
		})
	})

	it('accepts Go-style Id fields from create responses', async () => {
		mockCreateGroup.mockResolvedValue({ Id: 21 })
		mockAddTemplate.mockResolvedValue({ Id: 43 })
		mockAddTask.mockResolvedValue({ Id: 65 })

		const result = await createAiCampaign({
			campaignName: 'Generic Campaign',
			senderEmail: 'sender@gmail.com',
			subject: 'Hello',
			body: 'Hi {{first_name}},',
			ctaUrl: 'https://example.com',
			recipients: parseRecipientCsv('email,first_name\nalex@example.com,Alex'),
			sendAt: 1767196800000,
			trackOpen: true,
			trackClick: true,
		})

		expect(result).toEqual({
			groupId: 21,
			templateId: 43,
			taskId: 65,
		})
	})

	it('loads the best configured Gmail relay from the relay list', async () => {
		const relay = await loadBestGmailRelay()

		expect(mockGetSmtpList).toHaveBeenCalled()
		expect(relay).toEqual(expect.objectContaining({
			auth_user: 'healthy@gmail.com',
			relay_host: 'smtp.gmail.com',
		}))
	})

	it('tests SMTP and IMAP connectivity for a Gmail relay', async () => {
		const relay = await loadBestGmailRelay()

		await verifyGmailRelay(relay)

		expect(mockTestSmtp).toHaveBeenCalledWith({
			sender_domains: ['gmail.com'],
			relay_host: 'smtp.gmail.com',
			relay_port: 587,
			auth_user: 'healthy@gmail.com',
			auth_password: 'app-password',
		})
		expect(mockTestImap).toHaveBeenCalledWith({
			imap_host: 'imap.gmail.com',
			imap_port: '993',
			auth_user: 'healthy@gmail.com',
			auth_password: 'app-password',
		})
	})

	it('creates a test template and sends a real test email', async () => {
		const result = await sendAiCampaignTestEmail({
			campaignName: 'Flatkey US Campaign',
			senderEmail: 'healthy@gmail.com',
			subject: 'Cut your AI token bill by 40%',
			body: 'Hi {{first_name}},\nTry Flatkey here.',
			ctaUrl: 'https://flatkey.ai/keys',
			recipients: parseRecipientCsv('email,first_name\nalex@example.com,Alex'),
			sendAt: 1767196800000,
			trackOpen: true,
			trackClick: true,
		}, 'owner@example.com')

		expect(mockAddTemplate).toHaveBeenCalledWith(expect.objectContaining({
			temp_name: 'Flatkey US Campaign Test',
			html_content: expect.stringContaining('{{.Subscriber.first_name}}'),
		}))
		expect(mockSendTestEmail).toHaveBeenCalledWith({
			addresser: 'healthy@gmail.com',
			subject: 'Cut your AI token bill by 40%',
			recipient: 'owner@example.com',
			template_id: 34,
		})
		expect(result).toEqual({ templateId: 34 })
	})
})
