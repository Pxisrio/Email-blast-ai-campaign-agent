<template>
	<div class="ai-campaign-page p-24px">
		<div class="page-header">
			<div>
				<div class="bt-title">AI Campaign Agent</div>
				<p class="page-subtitle">
					One workflow for Gmail sending, first-name personalization, tracking, and launch checks.
				</p>
			</div>
			<n-tag type="success" round>{{ form.timezone }}</n-tag>
		</div>

		<div class="campaign-grid">
			<section class="panel campaign-form">
				<div class="panel-title">
					<i class="i-mdi-email-fast-outline"></i>
					<span>Campaign setup</span>
				</div>

				<n-form label-placement="top">
					<div class="two-col">
						<n-form-item label="Campaign name">
							<n-input v-model:value="form.campaignName" placeholder="Flatkey US Campaign"></n-input>
						</n-form-item>
						<n-form-item label="Sender Gmail">
							<n-input v-model:value="form.senderEmail" placeholder="sender@gmail.com"></n-input>
						</n-form-item>
					</div>

					<div class="two-col">
						<n-form-item label="Send time">
							<n-date-picker
								v-model:value="form.sendAt"
								type="datetime"
								clearable
								class="w-full">
							</n-date-picker>
						</n-form-item>
						<n-form-item label="CTA link">
							<n-input v-model:value="form.ctaUrl" placeholder="https://flatkey.ai/keys"></n-input>
						</n-form-item>
					</div>

					<n-form-item label="Subject">
						<n-input v-model:value="form.subject"></n-input>
					</n-form-item>

					<n-form-item label="Email body">
						<n-input v-model:value="form.body" type="textarea" :rows="8"></n-input>
					</n-form-item>

					<div class="tracking-row">
						<n-switch v-model:value="form.trackOpen"></n-switch>
						<span>Open tracking</span>
						<n-switch v-model:value="form.trackClick"></n-switch>
						<span>Click tracking</span>
					</div>

					<n-form-item label="Recipients CSV">
						<n-input v-model:value="form.recipientCsv" type="textarea" :rows="7"></n-input>
					</n-form-item>

					<div class="action-row">
						<n-button type="primary" @click="runPreflight">
							<i class="i-mdi-shield-check-outline mr-6px"></i>
							Run preflight
						</n-button>
						<n-button type="success" :loading="creatingCampaign" :disabled="!isReady" @click="handleCreateCampaign">
							<i class="i-mdi-send-clock-outline mr-6px"></i>
							Create scheduled campaign
						</n-button>
					</div>
				</n-form>
			</section>

			<section class="panel">
				<div class="panel-title">
					<i class="i-mdi-account-multiple-check-outline"></i>
					<span>Recipient preview</span>
				</div>

				<div class="metric-strip">
					<div>
						<strong>{{ recipients.length }}</strong>
						<span>valid recipients</span>
					</div>
					<div>
						<strong>{{ firstNameCoverage }}%</strong>
						<span>with first_name</span>
					</div>
				</div>

				<n-data-table
					size="small"
					:columns="recipientColumns"
					:data="recipientPreview"
					:pagination="false">
				</n-data-table>

				<div class="preview-mail">
					<div class="preview-label">Personalized preview</div>
					<pre>{{ personalizedPreview }}</pre>
				</div>
			</section>

			<section class="panel">
				<div class="panel-title">
					<i class="i-mdi-clipboard-check-outline"></i>
					<span>Preflight</span>
				</div>

				<div class="check-list">
					<div
						v-for="check in visibleChecks"
						:key="check.key"
						class="check-item"
						:class="{ passed: check.passed }">
						<i :class="check.passed ? 'i-mdi-check-circle-outline' : 'i-mdi-alert-circle-outline'"></i>
						<div>
							<strong>{{ check.label }}</strong>
							<span>{{ check.detail }}</span>
						</div>
					</div>
				</div>
			</section>

			<section class="panel">
				<div class="panel-title">
					<i class="i-mdi-chart-line"></i>
					<span>Metrics to monitor</span>
				</div>

				<div class="metrics-grid">
					<div v-for="metric in metrics" :key="metric.label" class="metric-card">
						<strong>{{ metric.value }}</strong>
						<span>{{ metric.label }}</span>
					</div>
				</div>

				<n-alert type="info" :bordered="false" class="mt-16px">
					Login and register conversions require the Flatkey website to call the existing
					<code>/conversion</code> endpoint after a user lands from the email.
				</n-alert>

				<n-alert v-if="automationResult" type="success" :bordered="false" class="mt-16px">
					Campaign created. Group #{{ automationResult.groupId }}, Template #{{ automationResult.templateId }},
					Task #{{ automationResult.taskId }}.
				</n-alert>
			</section>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { DataTableColumns, useMessage } from 'naive-ui'
import { createAiCampaign } from '@/api/modules/aiCampaign'
import {
	buildPreflightChecks,
	CampaignRecipient,
	parseRecipientCsv,
	personalizeBody,
	PreflightCheck,
} from '@/utils/aiCampaign'

const message = useMessage()
const creatingCampaign = ref(false)
const automationResult = ref<null | { groupId: number; templateId: number; taskId: number }>(null)

const defaultBody = `Hi {{first_name}},

If your team is using AI in production, you may be overpaying for the same LLM calls.

For example, GPT-5.5 is $3 input / $18 output per 1M tokens on Flatkey, compared with $5 input / $30 output elsewhere.

Same model. Same tokens. 40% lower cost.

Flatkey gives AI builders one compatible API to access GPT, Claude, and 200+ models. Just change one base_url and keep your existing stack.

You can try Flatkey here.

Best,
Flatkey team`

const form = reactive({
	campaignName: 'Flatkey US Campaign',
	senderEmail: '',
	sendAt: Date.now(),
	timezone: 'America/New_York',
	subject: 'Cut your AI token bill by 40%',
	body: defaultBody,
	ctaUrl: 'https://flatkey.ai/keys?utm_source=newsletter&utm_medium=email&utm_campaign=us',
	recipientCsv: 'email,first_name\nalex@example.com,Alex\nsam@example.com,Sam\nlee@example.com,',
	trackOpen: true,
	trackClick: true,
})

const preflightChecks = ref<PreflightCheck[]>([])

const recipients = computed(() => parseRecipientCsv(form.recipientCsv))

const firstNameCoverage = computed(() => {
	if (recipients.value.length === 0) return 0
	const withName = recipients.value.filter(recipient => recipient.first_name.trim()).length
	return Math.round((withName / recipients.value.length) * 100)
})

const recipientPreview = computed(() => recipients.value.slice(0, 5))

const recipientColumns: DataTableColumns<CampaignRecipient> = [
	{ title: 'Email', key: 'email' },
	{
		title: 'first_name',
		key: 'first_name',
		render: row => row.first_name || 'there',
	},
]

const personalizedPreview = computed(() => {
	const firstRecipient = recipients.value[0] ?? { first_name: '' }
	return personalizeBody(form.body, firstRecipient).split('\n').slice(0, 6).join('\n')
})

const visibleChecks = computed(() => {
	if (preflightChecks.value.length > 0) return preflightChecks.value
	return buildPreflightChecks({
		senderEmail: form.senderEmail,
		subject: form.subject,
		body: form.body,
		ctaUrl: form.ctaUrl,
		recipients: recipients.value,
		timezone: form.timezone,
		trackOpen: form.trackOpen,
		trackClick: form.trackClick,
	})
})

const isReady = computed(() => preflightChecks.value.length > 0 && preflightChecks.value.every(check => check.passed))

const metrics = computed(() => [
	{ label: 'Scheduled recipients', value: recipients.value.length },
	{ label: 'Open rate', value: 'pending' },
	{ label: 'CTR', value: 'pending' },
	{ label: 'Click-to-open', value: 'pending' },
	{ label: 'Login conversions', value: 'requires /conversion' },
	{ label: 'Register conversions', value: 'requires /conversion' },
])

const runPreflight = () => {
	preflightChecks.value = buildPreflightChecks({
		senderEmail: form.senderEmail,
		subject: form.subject,
		body: form.body,
		ctaUrl: form.ctaUrl,
		recipients: recipients.value,
		timezone: form.timezone,
		trackOpen: form.trackOpen,
		trackClick: form.trackClick,
	})

	if (preflightChecks.value.every(check => check.passed)) {
		message.success('Preflight passed. This campaign is ready to schedule.')
	} else {
		message.warning('Fix the failed preflight items before sending.')
	}
}

const buildCampaignDraft = () => ({
	campaignName: form.campaignName,
	senderEmail: form.senderEmail,
	subject: form.subject,
	body: form.body,
	ctaUrl: form.ctaUrl,
	recipients: recipients.value,
	sendAt: form.sendAt || Date.now(),
	trackOpen: form.trackOpen,
	trackClick: form.trackClick,
})

const handleCreateCampaign = async () => {
	if (!isReady.value) {
		runPreflight()
		return
	}

	try {
		creatingCampaign.value = true
		automationResult.value = await createAiCampaign(buildCampaignDraft())
		message.success('Campaign group, template, and scheduled task were created.')
	} catch (error) {
		const detail = error instanceof Error ? error.message : 'Failed to create campaign.'
		message.error(detail)
	} finally {
		creatingCampaign.value = false
	}
}
</script>

<style lang="scss" scoped>
.ai-campaign-page {
	background: #f5f7fb;
	min-height: 100%;
}

.page-header {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 16px;
	margin-bottom: 20px;
}

.page-subtitle {
	margin: 6px 0 0;
	color: #667085;
	font-size: 14px;
}

.campaign-grid {
	display: grid;
	grid-template-columns: minmax(0, 1.45fr) minmax(360px, 0.9fr);
	gap: 16px;
	align-items: start;
}

.panel {
	background: #fff;
	border: 1px solid #e6eaf2;
	border-radius: 8px;
	padding: 18px;
	box-shadow: 0 1px 2px rgb(16 24 40 / 4%);
}

.campaign-form {
	grid-row: span 3;
}

.panel-title {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 16px;
	color: #101828;
	font-size: 16px;
	font-weight: 600;
}

.panel-title i {
	font-size: 20px;
	color: #2563eb;
}

.two-col {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 12px;
}

.tracking-row {
	display: flex;
	align-items: center;
	gap: 10px;
	margin-bottom: 18px;
	color: #344054;
}

.action-row {
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
}

.metric-strip,
.metrics-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 10px;
	margin-bottom: 14px;
}

.metric-strip > div,
.metric-card {
	border: 1px solid #e6eaf2;
	border-radius: 8px;
	padding: 12px;
	background: #fbfcff;
}

.metric-strip strong,
.metric-card strong {
	display: block;
	color: #101828;
	font-size: 20px;
	line-height: 1.25;
}

.metric-strip span,
.metric-card span {
	color: #667085;
	font-size: 12px;
}

.preview-mail {
	margin-top: 14px;
}

.preview-label {
	margin-bottom: 8px;
	color: #667085;
	font-size: 12px;
	font-weight: 600;
	text-transform: uppercase;
}

.preview-mail pre {
	min-height: 120px;
	margin: 0;
	white-space: pre-wrap;
	word-break: break-word;
	border: 1px solid #e6eaf2;
	border-radius: 8px;
	padding: 12px;
	background: #0f172a;
	color: #e5e7eb;
	font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
	font-size: 12px;
}

.check-list {
	display: grid;
	gap: 10px;
}

.check-item {
	display: grid;
	grid-template-columns: 22px minmax(0, 1fr);
	gap: 10px;
	border: 1px solid #fee4e2;
	border-radius: 8px;
	padding: 10px;
	background: #fffbfa;
	color: #b42318;
}

.check-item.passed {
	border-color: #d1fadf;
	background: #f6fef9;
	color: #027a48;
}

.check-item i {
	margin-top: 2px;
	font-size: 18px;
}

.check-item strong {
	display: block;
	color: #101828;
	font-size: 13px;
}

.check-item span {
	color: #667085;
	font-size: 12px;
}

@media (max-width: 1024px) {
	.campaign-grid,
	.two-col {
		grid-template-columns: 1fr;
	}

	.campaign-form {
		grid-row: auto;
	}
}
</style>
