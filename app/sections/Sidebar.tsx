'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { HiPlus, HiChatBubbleLeftRight, HiXMark } from 'react-icons/hi2'

interface Conversation {
  id: string
  title: string
  messages: Array<{
    id: string
    role: 'user' | 'assistant'
    content: string
    sources?: Array<{ document_name: string; excerpt: string }>
    confidence?: string
    timestamp: Date
  }>
  sessionId: string
  createdAt: Date
  updatedAt: Date
}

interface SidebarProps {
  conversations: Conversation[]
  activeConversationId: string | null
  sidebarOpen: boolean
  onNewChat: () => void
  onSelectConversation: (id: string) => void
  onDeleteConversation: (id: string) => void
  onToggleSidebar: () => void
}

export default function Sidebar({
  conversations,
  activeConversationId,
  sidebarOpen,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  onToggleSidebar,
}: SidebarProps) {
  const formatDate = (date: Date) => {
    const d = new Date(date)
    const now = new Date()
    const diffMs = now.getTime() - d.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    return d.toLocaleDateString()
  }

  const groupedConversations = React.useMemo(() => {
    const groups: Record<string, Conversation[]> = {}
    const sorted = [...conversations].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    sorted.forEach((conv) => {
      const label = formatDate(conv.updatedAt)
      if (!groups[label]) groups[label] = []
      groups[label].push(conv)
    })
    return groups
  }, [conversations])

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={onToggleSidebar}
        />
      )}
      <aside
        className={cn(
          'fixed md:relative z-40 h-full flex flex-col border-r transition-all duration-300 ease-in-out',
          'bg-[hsl(210,40%,97%)] border-[hsl(214,32%,91%)]',
          sidebarOpen ? 'w-[280px] translate-x-0' : 'w-0 -translate-x-full md:w-0 md:-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-[hsl(214,32%,91%)]">
          <Button
            onClick={onNewChat}
            className="flex-1 mr-2 bg-[hsl(222,47%,11%)] text-[hsl(210,40%,98%)] hover:bg-[hsl(222,47%,18%)] rounded-[14px] font-medium tracking-[-0.01em]"
          >
            <HiPlus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleSidebar}
            className="md:hidden text-[hsl(215,16%,47%)] hover:text-[hsl(222,47%,11%)]"
          >
            <HiXMark className="w-5 h-5" />
          </Button>
        </div>

        <ScrollArea className="flex-1 px-2 py-3">
          {conversations.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <HiChatBubbleLeftRight className="w-8 h-8 mx-auto text-[hsl(215,16%,47%)] mb-2 opacity-50" />
              <p className="text-xs text-[hsl(215,16%,47%)]">No conversations yet</p>
            </div>
          ) : (
            Object.entries(groupedConversations).map(([label, convos]) => (
              <div key={label} className="mb-3">
                <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[hsl(215,16%,47%)]">
                  {label}
                </p>
                {convos.map((conv) => (
                  <div
                    key={conv.id}
                    className={cn(
                      'group flex items-center gap-2 px-3 py-2.5 rounded-[10px] cursor-pointer transition-colors mb-0.5',
                      activeConversationId === conv.id
                        ? 'bg-[hsl(210,40%,94%)] text-[hsl(222,47%,11%)]'
                        : 'text-[hsl(215,16%,47%)] hover:bg-[hsl(210,40%,94%)]/60 hover:text-[hsl(222,47%,11%)]'
                    )}
                    onClick={() => onSelectConversation(conv.id)}
                  >
                    <HiChatBubbleLeftRight className="w-4 h-4 flex-shrink-0 opacity-60" />
                    <span className="flex-1 text-sm truncate leading-snug tracking-[-0.01em]">
                      {conv.title}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteConversation(conv.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-[hsl(210,40%,92%)] transition-opacity"
                    >
                      <HiXMark className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ))
          )}
        </ScrollArea>

        <div className="p-3 border-t border-[hsl(214,32%,91%)]">
          <div className="flex items-center gap-2 px-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] text-[hsl(215,16%,47%)] tracking-[-0.01em]">Internal Knowledge Agent</span>
          </div>
        </div>
      </aside>
    </>
  )
}
