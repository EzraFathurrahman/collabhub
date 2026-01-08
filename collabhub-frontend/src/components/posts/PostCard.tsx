import clsx from 'clsx'
import { Link } from 'react-router-dom'
import { Post } from '../../types/post'
import { STATUS_COLORS } from '../../utils/constants'
import { formatDate, formatExpiryDate } from '../../utils/formatDate'

interface PostCardProps {
    post: Post
    showStatus?: boolean
    showActions?: boolean
    onRevive?: () => void
    onDelete?: () => void
}

// Color schemes for different project categories
const getCategoryColor = (tags: string[]) => {
    const tagNames = tags.map(t => t.toLowerCase())

    if (tagNames.some(t => ['ai', 'ml', 'machine learning', 'deep learning'].includes(t))) {
        return 'from-purple-500/20 to-pink-500/20 border-purple-500/30'
    }
    if (tagNames.some(t => ['blockchain', 'web3', 'crypto', 'solidity'].includes(t))) {
        return 'from-blue-500/20 to-cyan-500/20 border-blue-500/30'
    }
    if (tagNames.some(t => ['iot', 'hardware', 'raspberry pi', 'arduino'].includes(t))) {
        return 'from-green-500/20 to-emerald-500/20 border-green-500/30'
    }
    if (tagNames.some(t => ['design', 'ui', 'ux', 'figma'].includes(t))) {
        return 'from-pink-500/20 to-rose-500/20 border-pink-500/30'
    }
    return 'from-primary-500/20 to-accent-500/20 border-primary-500/30'
}

export default function PostCard({ post, showStatus = false, showActions = false, onRevive, onDelete }: PostCardProps) {
    const categoryGradient = getCategoryColor(post.tags.map(t => t.name))
    const progressPercentage = post.team_size ? Math.min((post.submission_count / post.team_size) * 100, 100) : 0

    return (
        <Link to={`/posts/${post.id}`} className="block group">
            <article className="relative bg-dark-900/80 backdrop-blur-xl border border-dark-800 rounded-2xl overflow-hidden hover:border-dark-700 hover:shadow-2xl hover:shadow-primary-500/10 transition-all duration-300">
                {/* Gradient accent bar on top */}
                <div className={clsx('h-1.5 bg-gradient-to-r', categoryGradient)} />

                <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1 min-w-0">
                            <h3 className="text-xl font-bold text-dark-100 group-hover:text-primary-400 transition-colors mb-2 line-clamp-2">
                                {post.title}
                            </h3>
                        </div>

                        {showStatus && (
                            <span className={clsx(
                                'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border shrink-0',
                                STATUS_COLORS[post.status]
                            )}>
                                {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                            </span>
                        )}
                    </div>

                    {/* Description */}
                    <p className="text-dark-400 text-sm mb-4 line-clamp-3 leading-relaxed">
                        {post.description}
                    </p>

                    {/* Tags - Featured category badge */}
                    {post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                            <span className={clsx(
                                'inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold border bg-gradient-to-r',
                                categoryGradient
                            )}>
                                {post.tags[0].name}
                            </span>
                            {post.tags.slice(1, 4).map((tag) => (
                                <span key={tag.id} className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-dark-800/50 text-dark-300 border border-dark-700/50">
                                    {tag.name}
                                </span>
                            ))}
                            {post.tags.length > 4 && (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium text-dark-500">
                                    +{post.tags.length - 4}
                                </span>
                            )}
                        </div>
                    )}

                    {/* Progress Bar */}
                    {post.team_size && (
                        <div className="mb-4">
                            <div className="flex items-center justify-between text-xs text-dark-500 mb-1.5">
                                <span className="font-medium">Team Progress</span>
                                <span>{post.submission_count} / {post.team_size} members</span>
                            </div>
                            <div className="w-full h-2 bg-dark-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500"
                                    style={{ width: `${progressPercentage}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-dark-800/50">
                        <div className="flex items-center gap-2">
                            {/* Creator avatar */}
                            <div className="flex items-center gap-2">
                                {post.is_anonymous ? (
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-dark-700 to-dark-800 flex items-center justify-center border border-dark-600">
                                        <svg className="w-4 h-4 text-dark-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-xs font-bold">
                                        {(post.creator?.display_name || post.creator?.email || 'U')[0].toUpperCase()}
                                    </div>
                                )}
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-dark-300">
                                        {post.is_anonymous ? 'Anonymous' : (post.creator?.display_name || 'Unknown')}
                                    </span>
                                    <span className="text-xs text-dark-500">{formatDate(post.created_at)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 text-sm">
                            <span className="flex items-center gap-1.5 text-dark-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                </svg>
                                <span className="font-semibold text-dark-300">{post.submission_count}</span>
                            </span>
                            <span className="flex items-center gap-1.5 text-dark-500 text-xs">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {formatExpiryDate(post.expires_at)}
                            </span>
                        </div>
                    </div>

                    {/* Actions for My Posts */}
                    {showActions && (
                        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-dark-800" onClick={(e) => e.preventDefault()}>
                            {post.status === 'expired' && onRevive && (
                                <button
                                    onClick={(e) => {
                                        e.preventDefault()
                                        onRevive()
                                    }}
                                    className="btn-secondary text-xs px-3 py-1.5"
                                >
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    Revive
                                </button>
                            )}
                            {onDelete && (
                                <button
                                    onClick={(e) => {
                                        e.preventDefault()
                                        onDelete()
                                    }}
                                    className="btn-danger text-xs px-3 py-1.5"
                                >
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    Delete
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </article>
        </Link>
    )
}
