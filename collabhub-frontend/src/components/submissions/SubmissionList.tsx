import { useQuery } from '@tanstack/react-query'
import { submissionsApi } from '../../api/submissions'
import { formatDate } from '../../utils/formatDate'

interface SubmissionListProps {
    postId: string
}

export default function SubmissionList({ postId }: SubmissionListProps) {
    const { data, isLoading, error } = useQuery({
        queryKey: ['submissions', postId],
        queryFn: () => submissionsApi.list(postId),
    })

    if (isLoading) {
        return (
            <div className="card">
                <div className="h-6 bg-dark-800 rounded w-40 mb-4" />
                <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="p-4 rounded-lg bg-dark-800/50 animate-pulse">
                            <div className="h-4 bg-dark-700 rounded w-1/3 mb-2" />
                            <div className="h-3 bg-dark-700 rounded w-full mb-1" />
                            <div className="h-3 bg-dark-700 rounded w-2/3" />
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    if (error) {
        return null
    }

    const submissions = data?.submissions || []

    return (
        <div className="card">
            <h3 className="text-lg font-semibold text-dark-100 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Join Requests
                <span className="text-sm font-normal text-dark-500">({submissions.length})</span>
            </h3>

            {submissions.length === 0 ? (
                <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-800/50 flex items-center justify-center">
                        <svg className="w-8 h-8 text-dark-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <p className="text-dark-500">No join requests yet</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {submissions.map((submission) => (
                        <div
                            key={submission.id}
                            className="p-4 rounded-xl bg-dark-800/50 border border-dark-700"
                        >
                            <div className="flex items-start justify-between gap-3 mb-3">
                                <div>
                                    <h4 className="font-medium text-dark-100">
                                        {submission.user.display_name || submission.user.email}
                                    </h4>
                                    {submission.user.display_name && (
                                        <p className="text-xs text-dark-500">{submission.user.email}</p>
                                    )}
                                </div>
                                <span className="text-xs text-dark-500">
                                    {formatDate(submission.created_at)}
                                </span>
                            </div>

                            <div className="space-y-3 text-sm">
                                <div>
                                    <p className="text-dark-500 mb-1">Why they want to join:</p>
                                    <p className="text-dark-300">{submission.reason}</p>
                                </div>
                                <div>
                                    <p className="text-dark-500 mb-1">What they can offer:</p>
                                    <p className="text-dark-300">{submission.offer}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
