import clsx from 'clsx'
import { useState } from 'react'
import { useTags } from '../../hooks/useTags'

interface PostFiltersProps {
    selectedTags: string[]
    onTagsChange: (tags: string[]) => void
}

export default function PostFilters({ selectedTags, onTagsChange }: PostFiltersProps) {
    const [showAllTags, setShowAllTags] = useState(false)
    const { data: tags, isLoading } = useTags()

    const displayedTags = showAllTags ? tags : tags?.slice(0, 10)

    const toggleTag = (tagName: string) => {
        if (selectedTags.includes(tagName)) {
            onTagsChange(selectedTags.filter((t) => t !== tagName))
        } else {
            onTagsChange([...selectedTags, tagName])
        }
    }

    const clearFilters = () => {
        onTagsChange([])
    }

    if (isLoading) {
        return (
            <div className="card mb-6">
                <div className="flex items-center gap-2 mb-3">
                    <div className="h-5 bg-dark-800 rounded w-20" />
                </div>
                <div className="flex flex-wrap gap-2">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="h-8 bg-dark-800 rounded-full w-16 animate-pulse" />
                    ))}
                </div>
            </div>
        )
    }

    if (!tags?.length) {
        return null
    }

    return (
        <div className="card mb-6">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-dark-400 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                    Filter by Tags
                </h3>
                {selectedTags.length > 0 && (
                    <button
                        onClick={clearFilters}
                        className="text-xs text-dark-500 hover:text-primary-400 transition-colors"
                    >
                        Clear all
                    </button>
                )}
            </div>

            <div className="flex flex-wrap gap-2">
                {displayedTags?.map((tag) => (
                    <button
                        key={tag.id}
                        onClick={() => toggleTag(tag.name)}
                        className={clsx(
                            'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                            selectedTags.includes(tag.name)
                                ? 'bg-primary-500/20 text-primary-400 border-primary-500/30'
                                : 'bg-dark-800/50 text-dark-400 border-dark-700 hover:border-dark-600 hover:text-dark-300'
                        )}
                    >
                        {tag.name}
                    </button>
                ))}
            </div>

            {tags && tags.length > 10 && (
                <button
                    onClick={() => setShowAllTags(!showAllTags)}
                    className="mt-3 text-xs text-primary-400 hover:text-primary-300 transition-colors"
                >
                    {showAllTags ? 'Show less' : `Show all ${tags.length} tags`}
                </button>
            )}

            {selectedTags.length > 0 && (
                <div className="mt-3 pt-3 border-t border-dark-800">
                    <span className="text-xs text-dark-500">
                        Active filters: {selectedTags.join(', ')}
                    </span>
                </div>
            )}
        </div>
    )
}
