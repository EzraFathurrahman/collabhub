import clsx from 'clsx'
import { KeyboardEvent, useCallback, useEffect, useState } from 'react'
import { useSuggestTags } from '../../hooks/useTags'
import { DEBOUNCE_DELAY, MAX_TAGS, MIN_DESCRIPTION_LENGTH } from '../../utils/constants'

interface TagInputProps {
    value: string[]
    onChange: (tags: string[]) => void
    description?: string
    error?: string
    disabled?: boolean
}

export default function TagInput({ value, onChange, description = '', error, disabled }: TagInputProps) {
    const [inputValue, setInputValue] = useState('')
    const [suggestions, setSuggestions] = useState<string[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)

    const suggestMutation = useSuggestTags()

    // Debounced tag suggestion
    useEffect(() => {
        if (description.length < MIN_DESCRIPTION_LENGTH) {
            setSuggestions([])
            return
        }

        const timer = setTimeout(async () => {
            try {
                const result = await suggestMutation.mutateAsync(description)
                // Filter out already selected tags
                const newSuggestions = result.suggested_tags.filter(
                    (tag) => !value.some((t) => t.toLowerCase() === tag.toLowerCase())
                )
                setSuggestions(newSuggestions)
                setShowSuggestions(newSuggestions.length > 0)
            } catch {
                // Silently fail
            }
        }, DEBOUNCE_DELAY)

        return () => clearTimeout(timer)
    }, [description, value])

    const addTag = useCallback((tag: string) => {
        const trimmedTag = tag.trim()
        if (
            trimmedTag &&
            value.length < MAX_TAGS &&
            !value.some((t) => t.toLowerCase() === trimmedTag.toLowerCase())
        ) {
            onChange([...value, trimmedTag])
        }
        setInputValue('')
    }, [value, onChange])

    const removeTag = useCallback((index: number) => {
        onChange(value.filter((_, i) => i !== index))
    }, [value, onChange])

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            addTag(inputValue)
        } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
            removeTag(value.length - 1)
        }
    }

    return (
        <div className="w-full">
            <label className="label">
                Tags
                <span className="text-dark-500 font-normal ml-1">({value.length}/{MAX_TAGS})</span>
            </label>

            {/* Tag input */}
            <div
                className={clsx(
                    'flex flex-wrap gap-2 p-3 rounded-xl bg-dark-800/50 border min-h-[52px]',
                    error ? 'border-red-500/50' : 'border-dark-700 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/50',
                    'transition-all duration-200'
                )}
            >
                {value.map((tag, index) => (
                    <span
                        key={index}
                        className="tag-removable group"
                        onClick={() => !disabled && removeTag(index)}
                    >
                        {tag}
                        <svg
                            className="w-3.5 h-3.5 ml-1 opacity-50 group-hover:opacity-100"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </span>
                ))}
                {value.length < MAX_TAGS && (
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={value.length === 0 ? 'Type and press Enter to add tags' : 'Add more...'}
                        disabled={disabled}
                        className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-dark-100 placeholder-dark-500"
                    />
                )}
            </div>

            {error && <p className="mt-1.5 text-sm text-red-400">{error}</p>}

            {/* AI Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
                <div className="mt-3 animate-slide-up">
                    <p className="text-xs text-dark-500 mb-2 flex items-center gap-1">
                        <svg className="w-4 h-4 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        AI-suggested tags:
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {suggestions.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => {
                                    addTag(tag)
                                    setSuggestions(suggestions.filter((s) => s !== tag))
                                }}
                                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
                         bg-accent-500/10 text-accent-400 border border-accent-500/20
                         hover:bg-accent-500/20 transition-colors cursor-pointer"
                            >
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {suggestMutation.isPending && description.length >= MIN_DESCRIPTION_LENGTH && (
                <div className="mt-2 flex items-center gap-2 text-xs text-dark-500">
                    <div className="w-3 h-3 border-2 border-accent-500 border-t-transparent rounded-full animate-spin" />
                    Generating tag suggestions...
                </div>
            )}
        </div>
    )
}
