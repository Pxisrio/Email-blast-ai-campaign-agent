import { RouteRecordRaw } from 'vue-router'
import { Layout } from '@/router/constant'

const route: RouteRecordRaw = {
	path: '/ai-campaign',
	component: Layout,
	meta: {
		sort: 2,
		key: 'ai-campaign',
		title: 'AI Campaign',
		icon: 'i-mdi-robot-outline',
	},
	children: [
		{
			path: '/ai-campaign',
			name: 'AICampaign',
			component: () => import('@/views/ai-campaign/index.vue'),
		},
	],
}

export default route

