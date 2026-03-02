'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { HiPaperAirplane, HiSparkles, HiMagnifyingGlass } from 'react-icons/hi2'
import SourceCard from './SourceCard'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: Array<{ document_name: string; excerpt: string }>
  confidence?: string
  timestamp: Date
}

interface ChatAreaProps {
  messages: Message[]
  loading: boolean
  inputValue: string
  onInputChange: (value: string) => void
  onSend: (message: string) => void
  onSuggestedClick: (question: string) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-[hsl(222,47%,11%)]">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-[hsl(222,47%,11%)]">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-[hsl(222,47%,11%)]">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm text-[hsl(222,47%,11%)] leading-[1.55]">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm text-[hsl(222,47%,11%)] leading-[1.55]">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm text-[hsl(222,47%,11%)] leading-[1.55]">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function getConfidenceColor(confidence: string) {
  switch (confidence?.toLowerCase()) {
    case 'high':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200'
    case 'medium':
      return 'bg-amber-100 text-amber-700 border-amber-200'
    case 'low':
      return 'bg-red-100 text-red-700 border-red-200'
    default:
      return 'bg-[hsl(210,40%,94%)] text-[hsl(215,16%,47%)] border-[hsl(214,32%,91%)]'
  }
}

const SUGGESTED_QUESTIONS = [
  "What's our PTO policy?",
  'Explain the onboarding process',
  'What are the company values?',
  'How do I submit an expense report?',
]

export default function ChatArea({
  messages,
  loading,
  inputValue,
  onInputChange,
  onSend,
  onSuggestedClick,
}: ChatAreaProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  React.useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px'
    }
  }, [inputValue])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (inputValue.trim() && !loading) {
        onSend(inputValue.trim())
      }
    }
  }

  const showWelcome = messages.length === 0

  return (
    <div className="flex-1 flex flex-col h-full min-w-0">
      {showWelcome ? (
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="max-w-xl w-full text-center">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-[hsl(210,40%,94%)] mx-auto mb-5">
              <HiSparkles className="w-7 h-7 text-[hsl(222,47%,11%)]" />
            </div>
            <h1 className="text-2xl font-bold text-[hsl(222,47%,11%)] mb-2 tracking-[-0.02em]">
              Ask anything about company docs
            </h1>
            <p className="text-sm text-[hsl(215,16%,47%)] mb-8 leading-[1.55] tracking-[-0.01em]">
              Search internal documents, policies, and knowledge base materials with AI-powered answers and source citations.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => onSuggestedClick(q)}
                  className="text-left px-4 py-3 rounded-[14px] border border-[hsl(214,32%,91%)] bg-white/75 backdrop-blur-[16px] hover:bg-[hsl(210,40%,96%)] hover:border-[hsl(214,32%,82%)] transition-all duration-200 shadow-sm hover:shadow-md group"
                >
                  <p className="text-sm text-[hsl(222,47%,11%)] font-medium tracking-[-0.01em] group-hover:text-[hsl(222,47%,15%)]">
                    {q}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-8 lg:px-16 py-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <div key={msg.id}>
                {msg.role === 'user' ? (
                  <div className="flex justify-end mb-1">
                    <div className="max-w-[80%] px-4 py-2.5 rounded-[14px] bg-[hsl(222,47%,11%)] text-[hsl(210,40%,98%)]">
                      <p className="text-sm leading-[1.55] tracking-[-0.01em] whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-1">
                    <div className="flex items-center gap-2 mb-2.5">
                      <div className="w-6 h-6 rounded-lg bg-[hsl(210,40%,94%)] flex items-center justify-center">
                        <HiSparkles className="w-3.5 h-3.5 text-[hsl(222,47%,11%)]" />
                      </div>
                      <span className="text-xs font-semibold text-[hsl(222,47%,11%)] tracking-[-0.01em]">
                        Knowledge Agent
                      </span>
                      {msg.confidence && (
                        <span className={cn('text-[10px] px-2 py-0.5 rounded-full border font-medium', getConfidenceColor(msg.confidence))}>
                          {msg.confidence} confidence
                        </span>
                      )}
                    </div>
                    <div className="pl-8">
                      <div className="rounded-[14px] border border-[hsl(214,32%,91%)] bg-white/75 backdrop-blur-[16px] p-4 shadow-sm">
                        {renderMarkdown(msg.content)}
                      </div>
                      {Array.isArray(msg.sources) && msg.sources.length > 0 && (
                        <div className="mt-3">
                          <div className="flex items-center gap-1.5 mb-2">
                            <HiMagnifyingGlass className="w-3 h-3 text-[hsl(215,16%,47%)]" />
                            <span className="text-[11px] font-semibold text-[hsl(215,16%,47%)] uppercase tracking-wider">
                              Sources ({msg.sources.length})
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {msg.sources.map((source, idx) => (
                              <SourceCard key={idx} source={source} index={idx} />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="mb-1">
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="w-6 h-6 rounded-lg bg-[hsl(210,40%,94%)] flex items-center justify-center">
                    <HiSparkles className="w-3.5 h-3.5 text-[hsl(222,47%,11%)]" />
                  </div>
                  <span className="text-xs font-semibold text-[hsl(222,47%,11%)] tracking-[-0.01em]">
                    Knowledge Agent
                  </span>
                </div>
                <div className="pl-8">
                  <div className="rounded-[14px] border border-[hsl(214,32%,91%)] bg-white/75 backdrop-blur-[16px] p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-4 h-4 border-2 border-[hsl(222,47%,11%)] border-t-transparent rounded-full animate-spin" />
                      <span className="text-sm text-[hsl(215,16%,47%)] tracking-[-0.01em]">Searching documents...</span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="h-3.5 bg-[hsl(210,40%,94%)] rounded-lg w-full animate-pulse" />
                      <div className="h-3.5 bg-[hsl(210,40%,94%)] rounded-lg w-5/6 animate-pulse" />
                      <div className="h-3.5 bg-[hsl(210,40%,94%)] rounded-lg w-4/6 animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="border-t border-[hsl(214,32%,91%)] bg-white/80 backdrop-blur-[16px] px-4 md:px-8 lg:px-16 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-2 rounded-[14px] border border-[hsl(214,32%,91%)] bg-white shadow-md px-4 py-2 focus-within:ring-2 focus-within:ring-[hsl(222,47%,11%)]/20 focus-within:border-[hsl(214,32%,82%)] transition-all">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question..."
              rows={1}
              disabled={loading}
              className="flex-1 resize-none bg-transparent text-sm text-[hsl(222,47%,11%)] placeholder:text-[hsl(215,16%,47%)] focus:outline-none leading-[1.55] tracking-[-0.01em] py-1 max-h-40"
            />
            <Button
              onClick={() => {
                if (inputValue.trim() && !loading) {
                  onSend(inputValue.trim())
                }
              }}
              disabled={!inputValue.trim() || loading}
              size="sm"
              className="rounded-[10px] bg-[hsl(222,47%,11%)] text-[hsl(210,40%,98%)] hover:bg-[hsl(222,47%,18%)] h-8 w-8 p-0 flex-shrink-0"
            >
              <HiPaperAirplane className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-[10px] text-[hsl(215,16%,47%)] text-center mt-2 tracking-[-0.01em]">
            Powered by Internal Knowledge Agent. Answers are generated from uploaded company documents.
          </p>
        </div>
      </div>
    </div>
  )
}
