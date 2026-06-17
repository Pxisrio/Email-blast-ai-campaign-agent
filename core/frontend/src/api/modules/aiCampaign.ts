import { createGroup } from '@/api/modules/contacts/group'
import { importSubscribers } from '@/api/modules/contacts/subscribers'
import { addTemplate } from '@/api/modules/market/template'
import { addTask, sendTestEmail } from '@/api/modules/market/task'
import { getSmtpList, testImap, testSmtp } from '@/api/modules/smtp'
import {
	buildAutomationInputs,
	CampaignAutomationDraft,
	GmailRelayCandidate,
	selectBestGmailRelay,
} from '@/utils/aiCampaign'

interface IdResult {
	id?: number
	Id?: number
	group_id?: number
	template_id?: number
	task_id?: number
}

const extractId = (result: unknown, keys: Array<keyof IdResult>, label: string) => {
	if (result && typeof result === 'object') {
		const map = result as IdResult
		for (const key of keys) {
			const value = map[key]
			if (typeof value === 'number' && value > 0) {
				return value
			}
		}
	}
	throw new Error(`AI Campaign could not read ${label} id from API response.`)
}

type RelayListResult = { list?: GmailRelayCandidate[] } | GmailRelayCandidate[]

const extractRelayList = (result: RelayListResult | unknown): GmailRelayCandidate[] => {
	if (Array.isArray(result)) return result
	if (result && typeof result === 'object' && Array.isArray((result as RelayListResult).list)) {
		return (result as { list: GmailRelayCandidate[] }).list
	}
	return []
}

export const loadBestGmailRelay = async () => {
	const relayResult = await getSmtpList()
	const relay = selectBestGmailRelay(extractRelayList(relayResult))
	if (!relay) {
		throw new Error('AI Campaign could not find an active Gmail relay with credentials.')
	}
	return relay
}

export const verifyGmailRelay = async (relay: GmailRelayCandidate) => {
	await testSmtp({
		sender_domains: relay.sender_domains || ['gmail.com'],
		relay_host: relay.relay_host || 'smtp.gmail.com',
		relay_port: Number(relay.relay_port || 587),
		auth_user: relay.auth_user,
		auth_password: relay.auth_password,
	})

	await testImap({
		imap_host: 'imap.gmail.com',
		imap_port: '993',
		auth_user: relay.auth_user,
		auth_password: relay.auth_password,
	})
}

export const sendAiCampaignTestEmail = async (draft: CampaignAutomationDraft, recipient: string) => {
	const inputs = buildAutomationInputs(draft)
	const templateResult = await addTemplate({
		...inputs.template,
		temp_name: `${draft.campaignName} Test`,
	})
	const templateId = extractId(templateResult, ['template_id', 'id', 'Id'], 'test template')

	await sendTestEmail({
		addresser: draft.senderEmail,
		subject: draft.subject,
		recipient,
		template_id: templateId,
	})

	return { templateId }
}

export const createAiCampaign = async (draft: CampaignAutomationDraft) => {
	const initialInputs = buildAutomationInputs(draft)
	const groupResult = await createGroup(initialInputs.group)
	const groupId = extractId(groupResult, ['group_id', 'id', 'Id'], 'group')

	const subscriberInputs = buildAutomationInputs(draft, { groupId })
	await importSubscribers(subscriberInputs.subscribers)

	const templateResult = await addTemplate(initialInputs.template)
	const templateId = extractId(templateResult, ['template_id', 'id', 'Id'], 'template')

	const taskInputs = buildAutomationInputs(draft, { groupId, templateId })
	const taskResult = await addTask(taskInputs.task)
	const taskId = extractId(taskResult, ['task_id', 'id', 'Id'], 'task')

	return {
		groupId,
		templateId,
		taskId,
	}
}
