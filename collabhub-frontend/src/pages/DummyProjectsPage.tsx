import PostList from '../components/posts/PostList'
import { dummyProjects } from '../data/dummyProjects'

export default function DummyProjectsPage() {
    return (
        <div className="max-w-6xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-12 animate-fade-in">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 mb-6">
                    <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
                    <span className="text-sm font-medium text-primary-400">Design Showcase</span>
                </div>

                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                    <span className="gradient-text">Beautiful Project Cards</span>
                    <br />
                    <span className="text-dark-100">Design Preview</span>
                </h1>
                <p className="text-lg text-dark-400 max-w-2xl mx-auto mb-8">
                    Explore our redesigned project cards with modern aesthetics, smart color coding,
                    progress indicators, and enhanced visual hierarchy.
                </p>

                {/* Design Features */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto mb-12">
                    <div className="card text-left">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex items-center justify-center mb-3">
                            <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-dark-100 mb-1">Smart Color Coding</h3>
                        <p className="text-sm text-dark-400">Categories automatically get beautiful gradient colors</p>
                    </div>

                    <div className="card text-left">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 flex items-center justify-center mb-3">
                            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-dark-100 mb-1">Progress Tracking</h3>
                        <p className="text-sm text-dark-400">Visual progress bars show team completion status</p>
                    </div>

                    <div className="card text-left">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 flex items-center justify-center mb-3">
                            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-dark-100 mb-1">Rich Details</h3>
                        <p className="text-sm text-dark-400">Creator avatars, timestamps, and engagement metrics</p>
                    </div>
                </div>
            </div>

            {/* Projects Grid */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-dark-100 mb-6 flex items-center gap-2">
                    <span>Sample Projects</span>
                    <span className="text-sm font-normal text-dark-500">({dummyProjects.length} items)</span>
                </h2>
                <PostList posts={dummyProjects} isLoading={false} emptyMessage="No projects to display" />
            </div>

            {/* Features List */}
            <div className="card mb-8">
                <h3 className="text-xl font-bold text-dark-100 mb-4">✨ Design Features</h3>
                <div className="grid md:grid-cols-2 gap-3">
                    <div className="flex items-start gap-2">
                        <span className="text-primary-400 mt-0.5">•</span>
                        <span className="text-sm text-dark-300">Gradient accent bars based on project category</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <span className="text-primary-400 mt-0.5">•</span>
                        <span className="text-sm text-dark-300">Animated progress bars with gradient fills</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <span className="text-primary-400 mt-0.5">•</span>
                        <span className="text-sm text-dark-300">Creator avatars with gradient backgrounds</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <span className="text-primary-400 mt-0.5">•</span>
                        <span className="text-sm text-dark-300">Enhanced typography and spacing</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <span className="text-primary-400 mt-0.5">•</span>
                        <span className="text-sm text-dark-300">Featured category badges with dynamic colors</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <span className="text-primary-400 mt-0.5">•</span>
                        <span className="text-sm text-dark-300">Smooth hover effects and transitions</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
