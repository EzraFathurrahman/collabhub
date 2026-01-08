import clsx from 'clsx'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import Button from '../components/common/Button'
import PostList from '../components/posts/PostList'
import { useDeletePost, useMyActivePosts, useMyExpiredPosts, useRevivePost } from '../hooks/usePosts'

type TabType = 'active' | 'expired'

export default function MyPostsPage() {
    const [activeTab, setActiveTab] = useState<TabType>('active')

    const { data: activeData, isLoading: activeLoading } = useMyActivePosts()
    const { data: expiredData, isLoading: expiredLoading } = useMyExpiredPosts()

    const revivePost = useRevivePost()
    const deletePost = useDeletePost()

    const handleRevive = async (id: string) => {
        try {
            await revivePost.mutateAsync(id)
            toast.success('Project revived successfully!')
        } catch {
            toast.error('Failed to revive project')
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this project?')) return

        try {
            await deletePost.mutateAsync(id)
            toast.success('Project deleted successfully')
        } catch {
            toast.error('Failed to delete project')
        }
    }

    const tabs: { id: TabType; label: string; count?: number }[] = [
        { id: 'active', label: 'Active', count: activeData?.posts?.length || 0 },
        { id: 'expired', label: 'Expired', count: expiredData?.posts?.length || 0 },
    ]

    return (
        <div className="max-w-6xl mx-auto animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-dark-100 mb-2">My Projects</h1>
                    <p className="text-dark-500">Manage your active and expired project posts</p>
                </div>
                <Link to="/create">
                    <Button>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create New
                    </Button>
                </Link>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 mb-6 bg-dark-900/50 rounded-xl border border-dark-800 max-w-fit">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={clsx(
                            'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                            activeTab === tab.id
                                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                                : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800/50'
                        )}
                    >
                        {tab.label}
                        {tab.count !== undefined && tab.count > 0 && (
                            <span className={clsx(
                                'ml-2 px-2 py-0.5 rounded-full text-xs',
                                activeTab === tab.id
                                    ? 'bg-white/20'
                                    : 'bg-dark-700 text-dark-400'
                            )}>
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Content */}
            {activeTab === 'active' && (
                <>
                    {activeData?.posts?.length === 0 && !activeLoading && (
                        <div className="text-center py-16">
                            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-dark-800/50 flex items-center justify-center">
                                <svg className="w-12 h-12 text-dark-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-dark-300 mb-2">No Active Projects</h3>
                            <p className="text-dark-500 mb-6">Create your first project and start collaborating!</p>
                            <Link to="/create">
                                <Button>Create Your First Project</Button>
                            </Link>
                        </div>
                    )}
                    <PostList
                        posts={activeData?.posts || []}
                        isLoading={activeLoading}
                        showStatus
                        showActions
                        onDelete={handleDelete}
                    />
                </>
            )}

            {activeTab === 'expired' && (
                <>
                    {expiredData?.posts?.length === 0 && !expiredLoading && (
                        <div className="text-center py-16">
                            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-dark-800/50 flex items-center justify-center">
                                <svg className="w-12 h-12 text-dark-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-dark-300 mb-2">No Expired Projects</h3>
                            <p className="text-dark-500">Your projects will appear here after 30 days</p>
                        </div>
                    )}
                    <PostList
                        posts={expiredData?.posts || []}
                        isLoading={expiredLoading}
                        showStatus
                        showActions
                        onRevive={handleRevive}
                        onDelete={handleDelete}
                    />
                </>
            )}
        </div>
    )
}
