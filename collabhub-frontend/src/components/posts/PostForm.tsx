import clsx from 'clsx'
import { TextareaHTMLAttributes, forwardRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { useCreatePost } from '../../hooks/usePosts'
import { CreatePostRequest } from '../../types/post'
import Button from '../common/Button'
import Input from '../common/Input'
import TagInput from '../common/TagInput'

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string
    error?: string
    helperText?: string
}

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
    ({ className, label, error, helperText, id, ...props }, ref) => {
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
                        'input min-h-[150px] resize-y',
                        error && 'input-error',
                        className
                    )}
                    {...props}
                />
                {error && <p className="mt-1.5 text-sm text-red-400">{error}</p>}
                {helperText && !error && (
                    <p className="mt-1.5 text-sm text-dark-500">{helperText}</p>
                )}
            </div>
        )
    }
)

TextArea.displayName = 'TextArea'

interface PostFormData {
    title: string
    description: string
    is_anonymous: boolean
    alias_name?: string
    team_size?: number
    communication_link: string
}

export default function PostForm() {
    const [tags, setTags] = useState<string[]>([])
    const navigate = useNavigate()
    const createPost = useCreatePost()

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<PostFormData>({
        defaultValues: {
            is_anonymous: false,
        },
    })

    const isAnonymous = watch('is_anonymous')
    const description = watch('description') || ''

    const onSubmit = async (data: PostFormData) => {
        if (tags.length === 0) {
            toast.error('Please add at least one tag')
            return
        }

        const request: CreatePostRequest = {
            ...data,
            team_size: data.team_size ? Number(data.team_size) : undefined,
            tags,
        }

        try {
            const post = await createPost.mutateAsync(request)
            toast.success('Project created successfully!')
            navigate(`/posts/${post.id}`)
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: { message?: string } } } }
            toast.error(err.response?.data?.error?.message || 'Failed to create project')
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Title */}
            <Input
                label="Project Title"
                placeholder="e.g., AI-Powered Recipe Generator"
                error={errors.title?.message}
                {...register('title', {
                    required: 'Title is required',
                    minLength: { value: 5, message: 'Title must be at least 5 characters' },
                    maxLength: { value: 255, message: 'Title must be at most 255 characters' },
                })}
            />

            {/* Description */}
            <TextArea
                label="Description"
                placeholder="Describe your project idea, what you're building, and what kind of collaborators you're looking for..."
                helperText={`${description.length}/5000 characters (min 50)`}
                error={errors.description?.message}
                {...register('description', {
                    required: 'Description is required',
                    minLength: { value: 50, message: 'Description must be at least 50 characters' },
                    maxLength: { value: 5000, message: 'Description must be at most 5000 characters' },
                })}
            />

            {/* Tags */}
            <TagInput
                value={tags}
                onChange={setTags}
                description={description}
                error={tags.length === 0 ? undefined : undefined}
            />

            {/* Team Size */}
            <Input
                type="number"
                label="Team Size (optional)"
                placeholder="e.g., 3"
                min={1}
                max={20}
                error={errors.team_size?.message}
                {...register('team_size', {
                    min: { value: 1, message: 'Team size must be at least 1' },
                    max: { value: 20, message: 'Team size must be at most 20' },
                })}
            />

            {/* Communication Link */}
            <Input
                label="Communication Link"
                placeholder="https://discord.gg/... or https://chat.whatsapp.com/..."
                helperText="Discord or WhatsApp group link for team communication"
                error={errors.communication_link?.message}
                {...register('communication_link', {
                    required: 'Communication link is required',
                    pattern: {
                        value: /^https?:\/\/.+/,
                        message: 'Please enter a valid URL',
                    },
                })}
            />

            {/* Anonymous Toggle */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-dark-800/50 border border-dark-700">
                <div>
                    <h4 className="font-medium text-dark-100">Post Anonymously</h4>
                    <p className="text-sm text-dark-500 mt-1">
                        Your identity will be hidden from other users
                    </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        className="sr-only peer"
                        {...register('is_anonymous')}
                    />
                    <div className="w-11 h-6 bg-dark-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary-500/50 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                </label>
            </div>

            {/* Alias Name (if anonymous) */}
            {isAnonymous && (
                <Input
                    label="Alias Name (optional)"
                    placeholder="e.g., CodeNinja42"
                    helperText="A nickname to display instead of your real name"
                    {...register('alias_name')}
                />
            )}

            {/* Submit */}
            <div className="flex justify-end gap-3 pt-4">
                <Button
                    type="button"
                    variant="secondary"
                    onClick={() => navigate(-1)}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    isLoading={createPost.isPending}
                >
                    Create Project
                </Button>
            </div>
        </form>
    )
}
