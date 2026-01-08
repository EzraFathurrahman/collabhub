import { Link } from 'react-router-dom'
import { useSimilarPosts } from '../../hooks/usePosts'
import { formatDate } from '../../utils/formatDate'

interface SimilarPostsProps {
    postId: string
}

export default function SimilarPosts({ postId }: SimilarPostsProps) {
    const { data, isLoading, error } = useSimilarPosts(postId, 5)

    if (isLoading) {
        return (
            <div className="card">
                <div className="flex items-center gap-2 mb-4">
                    <div className="w-5 h-5 rounded-full bg-accent-500/20" />
                    <div className="h-5 bg-dark-800 rounded w-32" />
                </div>
                <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="p-3 rounded-lg bg-dark-800/50 animate-pulse">
                            <div className="h-4 bg-dark-700 rounded w-3/4 mb-2" />
                            <div className="h-3 bg-dark-700 rounded w-1/2" />
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    if (error || !data?.similar_posts?.length) {
        return null
    }

    return (
        <div className="card">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-dark-100 mb-4">
                <svg className="w-5 h-5 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Similar Projects
            </h3>

            <div className="space-y-3">
                {data.similar_posts.map((post) => (
                    <Link
                        key={post.id}
                        to={`/posts/${post.id}`}
                        className="block p-4 rounded-xl bg-dark-800/50 border border-dark-700 
                     hover:border-dark-600 hover:bg-dark-800 transition-all group"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-dark-100 group-hover:text-primary-400 transition-colors truncate">
                                    {post.title}
                                </h4>
                                <p className="text-sm text-dark-500 mt-1 line-clamp-2">{post.description}</p>
                                <div className="flex items-center gap-3 mt-2 text-xs text-dark-500">
                                    <span>{formatDate(post.created_at)}</span>
                                    <span>•</span>
                                    <span>{post.submission_count} joining</span>
                                </div>
                            </div>
                            <div className="flex-shrink-0">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-accent-500/10 text-accent-400 border border-accent-500/20">
                                    {Math.round(post.similarity_score * 100)}% match
                                </span>
                            </div>
                        </div>

                        {post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3">
                                {post.tags.slice(0, 3).map((tag) => (
                                    <span
                                        key={tag.id}
                                        className="px-2 py-0.5 rounded-full text-xs bg-dark-700/50 text-dark-400"
                                    >
                                        {tag.name}
                                    </span>
                                ))}
                            </div>
                        )}
                    </Link>
                ))}
            </div>
        </div>
    )
}
