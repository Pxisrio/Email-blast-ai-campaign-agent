import { createGroup } from '@/api/modules/contacts/group'
import { importSubscribers } from '@/api/modules/contacts/subscribers'
import { addTemplate } from '@/api/modules/market/template'
import { addTask } from '@/api/modules/market/task'
import { buildAutomationInputs, CampaignAutomationDraft } from '@/utils/aiCampaign'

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
