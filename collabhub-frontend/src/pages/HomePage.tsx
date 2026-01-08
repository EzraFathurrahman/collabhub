import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/common/Button'
import PostFilters from '../components/filters/PostFilters'
import PostList from '../components/posts/PostList'
import { useAuth } from '../hooks/useAuth'
import { usePosts } from '../hooks/usePosts'
import { POSTS_PER_PAGE } from '../utils/constants'

export default function HomePage() {
    const { isAuthenticated } = useAuth()
    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [page, setPage] = useState(1)

    const { data, isLoading, error } = usePosts({
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        page,
        limit: POSTS_PER_PAGE,
        status: 'active',
    })

    const handleTagsChange = (tags: string[]) => {
        setSelectedTags(tags)
        setPage(1) // Reset to first page when filters change
    }

    return (
        <div className="max-w-6xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-12 animate-fade-in">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                    <span className="gradient-text">Discover & Build</span>
                    <br />
                    <span className="text-dark-100">Amazing Side Projects</span>
                </h1>
                <p className="text-lg text-dark-400 max-w-2xl mx-auto mb-8">
                    Connect with talented colleagues, find exciting projects to join,
                    or share your own ideas and build something amazing together.
                </p>
                {!isAuthenticated && (
                    <div className="flex items-center justify-center gap-4">
                        <Link to="/register">
                            <Button size="lg">
                                Get Started
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </svg>
                            </Button>
                        </Link>
                        <Link to="/login">
                            <Button variant="secondary" size="lg">
                                Sign In
                            </Button>
                        </Link>
                    </div>
                )}
                {isAuthenticated && (
                    <Link to="/create">
                        <Button size="lg">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Create New Project
                        </Button>
                    </Link>
                )}
            </div>

            {/* Filters */}
            <PostFilters selectedTags={selectedTags} onTagsChange={handleTagsChange} />

            {/* Error State */}
            {error && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
                        <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <p className="text-dark-400">Failed to load projects. Please try again later.</p>
                </div>
            )}

            {/* Posts List */}
            <PostList posts={data?.posts || []} isLoading={isLoading} emptyMessage="No projects found" />

            {/* Pagination */}
            {data && data.pagination.total_pages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-8">
                    <Button
                        variant="secondary"
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Previous
                    </Button>
                    <span className="text-sm text-dark-500">
                        Page {page} of {data.pagination.total_pages}
                    </span>
                    <Button
                        variant="secondary"
                        disabled={page === data.pagination.total_pages}
                        onClick={() => setPage(page + 1)}
                    >
                        Next
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Button>
                </div>
            )}
        </div>
    )
}
