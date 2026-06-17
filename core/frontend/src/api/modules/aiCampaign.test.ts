import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockCreateGroup = vi.fn()
const mockImportSubscribers = vi.fn()
const mockAddTemplate = vi.fn()
const mockAddTask = vi.fn()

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
}))

import { createAiCampaign } from './aiCampaign'
import { parseRecipientCsv } from '@/utils/aiCampaign'

describe('aiCampaign API orchestration', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockCreateGroup.mockResolvedValue({ group_id: 12 })
		mockImportSubscribers.mockResolvedValue({ imported: 2 })
		mockAddTemplate.mockResolvedValue({ id: 34 })
		mockAddTask.mockResolvedValue({ task_id: 56 })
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
})
