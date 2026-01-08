import { User } from './auth'

export interface Submission {
    id: string
    post_id: string
    user_id: string
    reason: string
    offer: string
    created_at: string
    user: User
}

export interface CreateSubmissionRequest {
    reason: string
    offer: string
}

export interface SubmissionResponse {
    id: string
    communication_link: string
    message: string
    created_at: string
}

export interface SubmissionListResponse {
    submissions: Submission[]
}
