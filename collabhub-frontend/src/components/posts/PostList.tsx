import { Post } from '../../types/post'
import PostCard from './PostCard'

interface PostListProps {
    posts: Post[]
    isLoading?: boolean
    emptyMessage?: string
    showStatus?: boolean
    showActions?: boolean
    onRevive?: (id: string) => void
    onDelete?: (id: string) => void
}

export default function PostList({
    posts,
    isLoading = false,
    emptyMessage = 'No posts found',
    showStatus = false,
    showActions = false,
    onRevive,
    onDelete,
}: PostListProps) {
    if (isLoading) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="card animate-pulse">
                        <div className="h-6 bg-dark-800 rounded w-3/4 mb-4" />
                        <div className="h-4 bg-dark-800 rounded w-1/2 mb-4" />
                        <div className="space-y-2 mb-4">
                            <div className="h-4 bg-dark-800 rounded" />
                            <div className="h-4 bg-dark-800 rounded w-5/6" />
                        </div>
                        <div className="flex gap-2">
                            <div className="h-6 bg-dark-800 rounded-full w-16" />
                            <div className="h-6 bg-dark-800 rounded-full w-16" />
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (posts.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-dark-800/50 flex items-center justify-center">
                    <svg
                        className="w-12 h-12 text-dark-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                        />
                    </svg>
                </div>
                <h3 className="text-xl font-semibold text-dark-300 mb-2">{emptyMessage}</h3>
                <p className="text-dark-500">Check back later or try adjusting your filters.</p>
            </div>
        )
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
                <PostCard
                    key={post.id}
                    post={post}
                    showStatus={showStatus}
                    showActions={showActions}
                    onRevive={onRevive ? () => onRevive(post.id) : undefined}
                    onDelete={onDelete ? () => onDelete(post.id) : undefined}
                />
            ))}
        </div>
    )
}
