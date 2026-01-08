import { User } from './auth'

export interface Tag {
    id: string
    name: string
}

export type PostStatus = 'active' | 'expired' | 'archived'

export interface Post {
    id: string
    title: string
    description: string
    creator?: User
    is_anonymous: boolean
    alias_name?: string
    team_size?: number
    communication_link?: string
    tags: Tag[]
    status: PostStatus
    submission_count: number
    created_at: string
    expires_at: string
}

export interface CreatePostRequest {
    title: string
    description: string
    is_anonymous: boolean
    alias_name?: string
    team_size?: number
    communication_link: string
    tags: string[]
}

export interface UpdatePostRequest {
    title?: string
    description?: string
    is_anonymous?: boolean
    alias_name?: string
    team_size?: number
    communication_link?: string
    tags?: string[]
}

export interface PostListParams {
    tags?: string[]
    status?: PostStatus
    page?: number
    limit?: number
}

export interface Pagination {
    page: number
    limit: number
    total: number
    total_pages: number
}

export interface PostListResponse {
    posts: Post[]
    pagination: Pagination
}

export interface SimilarPost extends Post {
    similarity_score: number
}

export interface SimilarPostsResponse {
    similar_posts: SimilarPost[]
}
