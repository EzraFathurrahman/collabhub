import { CreateSubmissionRequest, SubmissionListResponse, SubmissionResponse } from '../types/submission'
import api from './axios'

export const submissionsApi = {
    create: async (postId: string, data: CreateSubmissionRequest): Promise<SubmissionResponse> => {
        const response = await api.post<SubmissionResponse>(`/posts/${postId}/submissions`, data)
        return response.data
    },

    list: async (postId: string): Promise<SubmissionListResponse> => {
        const response = await api.get<SubmissionListResponse>(`/posts/${postId}/submissions`)
        return response.data
    },
}

export default submissionsApi
