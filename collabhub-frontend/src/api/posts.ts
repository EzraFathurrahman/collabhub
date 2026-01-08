import {
    CreatePostRequest,
    Post,
    PostListParams,
    PostListResponse,
    SimilarPostsResponse,
    UpdatePostRequest,
} from '../types/post'
import api from './axios'

export const postsApi = {
    list: async (params?: PostListParams): Promise<PostListResponse> => {
        const searchParams = new URLSearchParams()
        if (params?.tags?.length) {
            searchParams.append('tags', params.tags.join(','))
        }
        if (params?.status) {
            searchParams.append('status', params.status)
        }
        if (params?.page) {
            searchParams.append('page', params.page.toString())
        }
        if (params?.limit) {
            searchParams.append('limit', params.limit.toString())
        }

        const response = await api.get<PostListResponse>(`/posts?${searchParams.toString()}`)
        return response.data
    },

    get: async (id: string): Promise<Post> => {
        const response = await api.get<Post>(`/posts/${id}`)
        return response.data
    },

    create: async (data: CreatePostRequest): Promise<Post> => {
        const response = await api.post<Post>('/posts', data)
        return response.data
    },

    update: async (id: string, data: UpdatePostRequest): Promise<Post> => {
        const response = await api.put<Post>(`/posts/${id}`, data)
        return response.data
    },

    delete: async (id: string): Promise<void> => {
        await api.delete(`/posts/${id}`)
    },

    revive: async (id: string): Promise<Post> => {
        const response = await api.post<Post>(`/posts/${id}/revive`)
        return response.data
    },

    getSimilar: async (id: string, limit?: number): Promise<SimilarPostsResponse> => {
        const params = limit ? `?limit=${limit}` : ''
        const response = await api.get<SimilarPostsResponse>(`/posts/${id}/similar${params}`)
        return response.data
    },

    getMyActive: async (): Promise<{ posts: Post[] }> => {
        const response = await api.get<{ posts: Post[] }>('/posts/my/active')
        return response.data
    },

    getMyExpired: async (): Promise<{ posts: Post[] }> => {
        const response = await api.get<{ posts: Post[] }>('/posts/my/expired')
        return response.data
    },
}

export default postsApi
