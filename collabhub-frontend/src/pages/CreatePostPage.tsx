import PostForm from '../components/posts/PostForm'

export default function CreatePostPage() {
    return (
        <div className="max-w-2xl mx-auto animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-dark-100 mb-2">Create New Project</h1>
                <p className="text-dark-500">
                    Share your project idea and find amazing collaborators
                </p>
            </div>

            <div className="card">
                <PostForm />
            </div>

            {/* Tips */}
            <div className="mt-6 p-4 rounded-xl bg-primary-500/5 border border-primary-500/20">
                <h3 className="font-medium text-primary-400 mb-2 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Tips for a great project post
                </h3>
                <ul className="text-sm text-dark-400 space-y-1">
                    <li>• Write a clear, descriptive title that captures attention</li>
                    <li>• Explain what you're building and why it's exciting</li>
                    <li>• Mention what kind of collaborators you're looking for</li>
                    <li>• Add relevant tech stack tags to improve discoverability</li>
                    <li>• Provide a working communication link (Discord/WhatsApp)</li>
                </ul>
            </div>
        </div>
    )
}
