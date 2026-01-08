import clsx from 'clsx'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../components/common/Button'
import SimilarPosts from '../components/posts/SimilarPosts'
import JoinForm from '../components/submissions/JoinForm'
import SubmissionList from '../components/submissions/SubmissionList'
import { useAuth } from '../hooks/useAuth'
import { useDeletePost, usePost } from '../hooks/usePosts'
import { STATUS_COLORS } from '../utils/constants'
import { formatExpiryDate, formatFullDate } from '../utils/formatDate'

export default function PostDetailPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { user, isAuthenticated } = useAuth()
    const { data: post, isLoading, error } = usePost(id!)
    const deletePost = useDeletePost()
    const [showJoinForm, setShowJoinForm] = useState(false)

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto animate-pulse">
                <div className="card mb-6">
                    <div className="h-8 bg-dark-800 rounded w-3/4 mb-4" />
                    <div className="h-4 bg-dark-800 rounded w-1/2 mb-6" />
                    <div className="space-y-2 mb-6">
                        <div className="h-4 bg-dark-800 rounded" />
                        <div className="h-4 bg-dark-800 rounded" />
                        <div className="h-4 bg-dark-800 rounded w-5/6" />
                    </div>
                    <div className="flex gap-2">
                        <div className="h-8 bg-dark-800 rounded-full w-20" />
                        <div className="h-8 bg-dark-800 rounded-full w-20" />
                    </div>
                </div>
            </div>
        )
    }

    if (error || !post) {
        return (
            <div className="max-w-4xl mx-auto text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-dark-800/50 flex items-center justify-center">
                    <svg className="w-12 h-12 text-dark-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h2 className="text-xl font-semibold text-dark-300 mb-2">Project Not Found</h2>
                <p className="text-dark-500 mb-6">This project may have been deleted or never existed.</p>
                <Link to="/">
                    <Button variant="secondary">Back to Home</Button>
                </Link>
            </div>
        )
    }

    const isOwner = user?.id === post.creator?.id
    const canJoin = isAuthenticated && !isOwner && post.status === 'active'

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this project?')) return

        try {
            await deletePost.mutateAsync(id!)
            toast.success('Project deleted successfully')
            navigate('/')
        } catch {
            toast.error('Failed to delete project')
        }
    }

    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            {/* Back Link */}
            <Link
                to="/"
                className="inline-flex items-center gap-2 text-dark-500 hover:text-dark-300 mb-6 transition-colors"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Projects
            </Link>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Post Details */}
                    <article className="card">
                        {/* Status Badge */}
                        {post.status !== 'active' && (
                            <div className="mb-4">
                                <span className={clsx(
                                    'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border',
                                    STATUS_COLORS[post.status]
                                )}>
                                    {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                                </span>
                            </div>
                        )}

                        {/* Title */}
                        <h1 className="text-2xl md:text-3xl font-bold text-dark-100 mb-4">
                            {post.title}
                        </h1>

                        {/* Meta */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-dark-500 mb-6">
                            <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {post.is_anonymous
                                    ? post.alias_name || 'Anonymous'
                                    : post.creator?.display_name || post.creator?.email || 'Unknown'}
                            </span>
                            <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {formatFullDate(post.created_at)}
                            </span>
                            {post.team_size && (
                                <span className="flex items-center gap-1">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    {post.team_size} members
                                </span>
                            )}
                            <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {formatExpiryDate(post.expires_at)}
                            </span>
                        </div>

                        {/* Description */}
                        <div className="prose prose-invert max-w-none mb-6">
                            <p className="text-dark-300 whitespace-pre-wrap">{post.description}</p>
                        </div>

                        {/* Tags */}
                        {post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-6">
                                {post.tags.map((tag) => (
                                    <span key={tag.id} className="tag">
                                        {tag.name}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Stats */}
                        <div className="flex items-center gap-6 py-4 border-t border-dark-800">
                            <div className="flex items-center gap-2 text-dark-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                <span>{post.submission_count} people want to join</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-3 pt-4 border-t border-dark-800">
                            {canJoin && (
                                <Button onClick={() => setShowJoinForm(true)}>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                    </svg>
                                    Join This Project
                                </Button>
                            )}

                            {!isAuthenticated && post.status === 'active' && (
                                <Link to="/login">
                                    <Button>
                                        Sign In to Join
                                    </Button>
                                </Link>
                            )}

                            {isOwner && (
                                <>
                                    {post.communication_link && (
                                        <a
                                            href={post.communication_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn-secondary"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                            Team Chat
                                        </a>
                                    )}
                                    <Button variant="danger" onClick={handleDelete} isLoading={deletePost.isPending}>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        Delete
                                    </Button>
                                </>
                            )}
                        </div>
                    </article>

                    {/* Submissions (Owner Only) */}
                    {isOwner && <SubmissionList postId={id!} />}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Similar Posts */}
                    <SimilarPosts postId={id!} />
                </div>
            </div>

            {/* Join Form Modal */}
            <JoinForm
                postId={id!}
                isOpen={showJoinForm}
                onClose={() => setShowJoinForm(false)}
            />
        </div>
    )
}
