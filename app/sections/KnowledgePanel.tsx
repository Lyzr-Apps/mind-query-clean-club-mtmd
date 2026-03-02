'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { KnowledgeBaseUpload } from '@/components/KnowledgeBaseUpload'
import { HiXMark, HiCloudArrowUp } from 'react-icons/hi2'
import { cn } from '@/lib/utils'

interface KnowledgePanelProps {
  ragId: string
  isOpen: boolean
  onClose: () => void
}

export default function KnowledgePanel({ ragId, isOpen, onClose }: KnowledgePanelProps) {
  if (!isOpen) return null

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 z-50 transition-opacity"
        onClick={onClose}
      />
      <div
        className={cn(
          'fixed right-0 top-0 h-full w-full max-w-md z-50',
          'bg-white shadow-2xl transition-transform duration-300',
          'border-l border-[hsl(214,32%,91%)]',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-5 border-b border-[hsl(214,32%,91%)]">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-[10px] bg-[hsl(210,40%,94%)]">
              <HiCloudArrowUp className="w-4 h-4 text-[hsl(222,47%,11%)]" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[hsl(222,47%,11%)] tracking-[-0.01em]">
                Knowledge Base
              </h2>
              <p className="text-[11px] text-[hsl(215,16%,47%)]">
                Upload documents to expand the knowledge base
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-[hsl(215,16%,47%)] hover:text-[hsl(222,47%,11%)]"
          >
            <HiXMark className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-5 overflow-y-auto h-[calc(100%-80px)]">
          <KnowledgeBaseUpload ragId={ragId} />
        </div>
      </div>
    </>
  )
}
