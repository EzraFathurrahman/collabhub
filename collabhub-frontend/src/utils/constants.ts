export const APP_NAME = 'CollabHub'

export const MIN_DESCRIPTION_LENGTH = 50
export const MAX_DESCRIPTION_LENGTH = 5000
export const MIN_TITLE_LENGTH = 5
export const MAX_TITLE_LENGTH = 255
export const MAX_TAGS = 10
export const MIN_TEAM_SIZE = 1
export const MAX_TEAM_SIZE = 20

export const POST_EXPIRY_DAYS = 30

export const POSTS_PER_PAGE = 10

export const DEBOUNCE_DELAY = 500

export const STATUS_LABELS = {
    active: 'Active',
    expired: 'Expired',
    archived: 'Archived',
} as const

export const STATUS_COLORS = {
    active: 'bg-green-500/10 text-green-400 border-green-500/20',
    expired: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    archived: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
} as const
