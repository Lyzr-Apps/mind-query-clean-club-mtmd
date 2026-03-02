'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { HiDocumentText, HiChevronRight, HiChevronDown } from 'react-icons/hi2'

interface Source {
  document_name: string
  excerpt: string
}

interface SourceCardProps {
  source: Source
  index: number
}

export default function SourceCard({ source, index }: SourceCardProps) {
  const [expanded, setExpanded] = React.useState(false)

  return (
    <button
      onClick={() => setExpanded(!expanded)}
      className={cn(
        'w-full text-left rounded-[12px] border transition-all duration-200',
        'border-[hsl(214,32%,91%)] hover:border-[hsl(214,32%,82%)]',
        'bg-white/75 backdrop-blur-[16px] shadow-sm hover:shadow-md',
        expanded ? 'ring-1 ring-[hsl(214,32%,85%)]' : ''
      )}
    >
      <div className="flex items-center gap-2.5 px-3.5 py-2.5">
        <div className="flex items-center justify-center w-6 h-6 rounded-md bg-[hsl(210,40%,94%)] text-[hsl(222,47%,11%)] flex-shrink-0">
          <HiDocumentText className="w-3.5 h-3.5" />
        </div>
        <span className="flex-1 text-xs font-medium text-[hsl(222,47%,11%)] truncate tracking-[-0.01em]">
          {source?.document_name ?? `Source ${index + 1}`}
        </span>
        {expanded ? (
          <HiChevronDown className="w-3.5 h-3.5 text-[hsl(215,16%,47%)] flex-shrink-0" />
        ) : (
          <HiChevronRight className="w-3.5 h-3.5 text-[hsl(215,16%,47%)] flex-shrink-0" />
        )}
      </div>
      {expanded && source?.excerpt && (
        <div className="px-3.5 pb-3 pt-0">
          <div className="border-t border-[hsl(214,32%,91%)] pt-2.5">
            <p className="text-xs text-[hsl(215,16%,47%)] leading-relaxed tracking-[-0.01em] whitespace-pre-wrap">
              {source.excerpt}
            </p>
          </div>
        </div>
      )}
    </button>
  )
}
