import clsx from 'clsx'
import { TextareaHTMLAttributes, forwardRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { submissionsApi } from '../../api/submissions'
import { CreateSubmissionRequest } from '../../types/submission'
import Button from '../common/Button'
import Modal from '../common/Modal'

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string
    error?: string
}

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
    ({ className, label, error, id, ...props }, ref) => {
        const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-')

        return (
            <div className="w-full">
                {label && (
                    <label htmlFor={textareaId} className="label">
                        {label}
                    </label>
                )}
                <textarea
                    ref={ref}
                    id={textareaId}
                    className={clsx(
                        'input min-h-[100px] resize-y',
                        error && 'input-error',
                        className
                    )}
                    {...props}
                />
                {error && <p className="mt-1.5 text-sm text-red-400">{error}</p>}
            </div>
        )
    }
)

TextArea.displayName = 'TextArea'

interface JoinFormProps {
    postId: string
    isOpen: boolean
    onClose: () => void
}

export default function JoinForm({ postId, isOpen, onClose }: JoinFormProps) {
    const [communicationLink, setCommunicationLink] = useState<string | null>(null)

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<CreateSubmissionRequest>()

    const onSubmit = async (data: CreateSubmissionRequest) => {
        try {
            const response = await submissionsApi.create(postId, data)
            setCommunicationLink(response.communication_link)
            toast.success('Application submitted successfully!')
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: { message?: string } } } }
            toast.error(err.response?.data?.error?.message || 'Failed to submit application')
        }
    }

    const handleClose = () => {
        reset()
        setCommunicationLink(null)
        onClose()
    }

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Join This Project" size="lg">
            {communicationLink ? (
                <div className="text-center py-4">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
                        <svg
                            className="w-8 h-8 text-green-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5 13l4 4L19 7"
                            />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-dark-100 mb-2">You're In! 🎉</h3>
                    <p className="text-dark-400 mb-6">
                        Your application has been submitted. Join the team using the link below:
                    </p>
                    <a
                        href={communicationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary w-full"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                            />
                        </svg>
                        Join Team Chat
                    </a>
                    <button
                        onClick={handleClose}
                        className="mt-4 text-sm text-dark-500 hover:text-dark-300"
                    >
                        Close
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <TextArea
                        label="Why do you want to join?"
                        placeholder="Tell the project creator why you're interested in this project..."
                        error={errors.reason?.message}
                        {...register('reason', {
                            required: 'This field is required',
                            minLength: { value: 10, message: 'Please provide more details (min 10 characters)' },
                            maxLength: { value: 1000, message: 'Too long (max 1000 characters)' },
                        })}
                    />

                    <TextArea
                        label="What can you offer?"
                        placeholder="Describe your skills and how you can contribute to the project..."
                        error={errors.offer?.message}
                        {...register('offer', {
                            required: 'This field is required',
                            minLength: { value: 10, message: 'Please provide more details (min 10 characters)' },
                            maxLength: { value: 1000, message: 'Too long (max 1000 characters)' },
                        })}
                    />

                    <div className="flex gap-3 pt-2">
                        <Button type="button" variant="secondary" onClick={handleClose} className="flex-1">
                            Cancel
                        </Button>
                        <Button type="submit" isLoading={isSubmitting} className="flex-1">
                            Submit Application
                        </Button>
                    </div>
                </form>
            )}
        </Modal>
    )
}
