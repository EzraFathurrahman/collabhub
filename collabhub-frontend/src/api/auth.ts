import { AuthResponse, LoginRequest, RegisterRequest, User } from '../types/auth'
import api from './axios'

export const authApi = {
    register: async (data: RegisterRequest): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/register', data)
        return response.data
    },

    login: async (data: LoginRequest): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/login', data)
        return response.data
    },

    refresh: async (token: string): Promise<{ token: string }> => {
        const response = await api.post<{ token: string }>('/auth/refresh', { token })
        return response.data
    },

    me: async (): Promise<{ user: User }> => {
        const response = await api.get<{ user: User }>('/auth/me')
        return response.data
    },
}

export default authApi
