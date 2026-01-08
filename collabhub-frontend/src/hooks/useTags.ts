import { useMutation, useQuery } from '@tanstack/react-query'
import tagsApi from '../api/tags'

export function useTags() {
    return useQuery({
        queryKey: ['tags'],
        queryFn: async () => {
            const response = await tagsApi.list()
            return response.tags
        },
        staleTime: 1000 * 60 * 10, // 10 minutes
    })
}

export function useSuggestTags() {
    return useMutation({
        mutationFn: (description: string) => tagsApi.suggest(description),
    })
}
