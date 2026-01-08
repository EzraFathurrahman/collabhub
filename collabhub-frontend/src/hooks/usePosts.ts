import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import postsApi from '../api/posts'
import { CreatePostRequest, PostListParams, UpdatePostRequest } from '../types/post'

export function usePosts(params?: PostListParams) {
    return useQuery({
        queryKey: ['posts', params],
        queryFn: () => postsApi.list(params),
    })
}

export function usePost(id: string) {
    return useQuery({
        queryKey: ['post', id],
        queryFn: () => postsApi.get(id),
        enabled: !!id,
    })
}

export function useSimilarPosts(id: string, limit?: number) {
    return useQuery({
        queryKey: ['similar-posts', id, limit],
        queryFn: () => postsApi.getSimilar(id, limit),
        enabled: !!id,
    })
}

export function useMyActivePosts() {
    return useQuery({
        queryKey: ['my-posts', 'active'],
        queryFn: postsApi.getMyActive,
    })
}

export function useMyExpiredPosts() {
    return useQuery({
        queryKey: ['my-posts', 'expired'],
        queryFn: postsApi.getMyExpired,
    })
}

export function useCreatePost() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (data: CreatePostRequest) => postsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['posts'] })
            queryClient.invalidateQueries({ queryKey: ['my-posts'] })
        },
    })
}

export function useUpdatePost() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdatePostRequest }) =>
            postsApi.update(id, data),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['posts'] })
            queryClient.invalidateQueries({ queryKey: ['post', id] })
            queryClient.invalidateQueries({ queryKey: ['my-posts'] })
        },
    })
}

export function useDeletePost() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => postsApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['posts'] })
            queryClient.invalidateQueries({ queryKey: ['my-posts'] })
        },
    })
}

export function useRevivePost() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => postsApi.revive(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['posts'] })
            queryClient.invalidateQueries({ queryKey: ['my-posts'] })
        },
    })
}
