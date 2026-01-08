import { Tag } from '../types/post'
import api from './axios'

export const tagsApi = {
    list: async (): Promise<{ tags: Tag[] }> => {
        const response = await api.get<{ tags: Tag[] }>('/tags')
        return response.data
    },

    suggest: async (description: string): Promise<{ suggested_tags: string[] }> => {
        const response = await api.post<{ suggested_tags: string[] }>('/tags/suggest', { description })
        return response.data
    },
}

export default tagsApi
