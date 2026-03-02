'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { HiBars3, HiCloudArrowUp } from 'react-icons/hi2'

import Sidebar from './sections/Sidebar'
import ChatArea from './sections/ChatArea'
import KnowledgePanel from './sections/KnowledgePanel'

// --- Constants ---
const AGENT_ID = '69a543d7d59147c2c2e3d173'
const RAG_ID = '69a543c600c2d274880f8d1d'
const STORAGE_KEY = 'ik-chat-conversations'

// --- Types ---
interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: Array<{ document_name: string; excerpt: string }>
  confidence?: string
  timestamp: Date
}

interface Conversation {
  id: string
  title: string
  messages: Message[]
  sessionId: string
  createdAt: Date
  updatedAt: Date
}

// --- Theme ---
const THEME_VARS = {
  '--background': '0 0% 100%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 98%',
  '--card-foreground': '222 47% 11%',
  '--primary': '222 47% 11%',
  '--primary-foreground': '210 40% 98%',
  '--secondary': '210 40% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--muted': '210 40% 94%',
  '--muted-foreground': '215 16% 47%',
  '--border': '214 32% 91%',
  '--input': '214 32% 85%',
  '--accent': '210 40% 92%',
  '--radius': '0.875rem',
} as React.CSSProperties

// --- Sample Data ---
const SAMPLE_MESSAGES: Message[] = [
  {
    id: 'sample-1',
    role: 'user',
    content: "What's our PTO policy?",
    timestamp: new Date(Date.now() - 120000),
  },
  {
    id: 'sample-2',
    role: 'assistant',
    content:
      "Based on the company handbook, here is a summary of the **PTO policy**:\n\n### Annual Allowance\n- Full-time employees receive **20 days** of paid time off per year\n- PTO accrues at a rate of 1.67 days per month\n- Unused PTO can roll over up to **5 days** into the next calendar year\n\n### Requesting Time Off\n1. Submit requests through the HR portal at least **2 weeks** in advance\n2. Manager approval is required for requests of 3+ consecutive days\n3. Holiday blackout periods apply during Q4 close (December 15-31)\n\n### Sick Leave\n- Sick leave is separate from PTO, with **10 days** per year\n- A doctor's note is required for absences exceeding 3 consecutive days",
    sources: [
      {
        document_name: 'Employee_Handbook_2024.pdf',
        excerpt:
          'Full-time employees are entitled to 20 days of paid time off annually, accruing monthly at 1.67 days. Rollover is limited to 5 unused days.',
      },
      {
        document_name: 'HR_Policies_Update_Q1.docx',
        excerpt:
          'PTO requests must be submitted at least 2 weeks in advance via the HR portal. Manager approval is required for requests spanning 3 or more consecutive business days.',
      },
    ],
    confidence: 'high',
    timestamp: new Date(Date.now() - 60000),
  },
  {
    id: 'sample-3',
    role: 'user',
    content: 'Can I carry over more than 5 days?',
    timestamp: new Date(Date.now() - 30000),
  },
  {
    id: 'sample-4',
    role: 'assistant',
    content:
      "According to the policy, the standard rollover limit is **5 days**. However, there are exceptions:\n\n- **Special approval**: Your department head can authorize an additional rollover of up to 3 days in exceptional circumstances\n- **Tenure bonus**: Employees with 5+ years of tenure receive an increased rollover cap of **8 days**\n- **Unused PTO payout**: Any days beyond the rollover cap can be paid out at 75% of your daily rate if requested before December 1st\n\nI'd recommend speaking with your HR representative to discuss your specific situation.",
    sources: [
      {
        document_name: 'Employee_Handbook_2024.pdf',
        excerpt:
          'Rollover exceptions may be granted by department heads for up to 3 additional days. Employees with 5+ years of continuous service have an increased rollover cap of 8 days.',
      },
    ],
    confidence: 'high',
    timestamp: new Date(),
  },
]

const SAMPLE_CONVERSATION: Conversation = {
  id: 'sample-conv',
  title: "What's our PTO policy?",
  messages: SAMPLE_MESSAGES,
  sessionId: 'sample-session',
  createdAt: new Date(Date.now() - 120000),
  updatedAt: new Date(),
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Helpers ---
function generateId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveConversations(convos: Conversation[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(convos))
  } catch {
    // storage full — ignore
  }
}

// --- Main Page ---
export default function Page() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [knowledgePanelOpen, setKnowledgePanelOpen] = useState(false)
  const [useSampleData, setUseSampleData] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Load conversations from localStorage on mount
  useEffect(() => {
    setMounted(true)
    const saved = loadConversations()
    setConversations(saved)
  }, [])

  // Save to localStorage whenever conversations change
  useEffect(() => {
    if (mounted && !useSampleData) {
      saveConversations(conversations)
    }
  }, [conversations, mounted, useSampleData])

  const activeConversation = useSampleData
    ? SAMPLE_CONVERSATION
    : conversations.find((c) => c.id === activeConversationId) ?? null

  const displayedMessages: Message[] = activeConversation?.messages ?? []

  const createNewConversation = useCallback((): Conversation => {
    const conv: Conversation = {
      id: generateId(),
      title: 'New conversation',
      messages: [],
      sessionId: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    setConversations((prev) => [conv, ...prev])
    setActiveConversationId(conv.id)
    return conv
  }, [])

  const handleNewChat = useCallback(() => {
    if (useSampleData) {
      setUseSampleData(false)
    }
    setInputValue('')
    createNewConversation()
  }, [createNewConversation, useSampleData])

  const handleSelectConversation = useCallback(
    (id: string) => {
      if (useSampleData) return
      setActiveConversationId(id)
      setInputValue('')
    },
    [useSampleData]
  )

  const handleDeleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (activeConversationId === id) {
        setActiveConversationId(null)
      }
    },
    [activeConversationId]
  )

  const handleSend = useCallback(
    async (message: string) => {
      if (!message.trim() || loading || useSampleData) return

      let conv = conversations.find((c) => c.id === activeConversationId)
      let convId = activeConversationId

      if (!conv) {
        const newConv = createNewConversation()
        conv = newConv
        convId = newConv.id
      }

      const userMsg: Message = {
        id: generateId(),
        role: 'user',
        content: message,
        timestamp: new Date(),
      }

      // Update title if first message
      const isFirst = (conv?.messages?.length ?? 0) === 0
      const newTitle = isFirst ? message.slice(0, 50) : conv?.title ?? 'Chat'

      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                title: newTitle,
                messages: [...c.messages, userMsg],
                updatedAt: new Date(),
              }
            : c
        )
      )
      setInputValue('')
      setLoading(true)

      try {
        const sessionId = conv?.sessionId ?? generateId()
        const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })

        let answer = ''
        let sources: Array<{ document_name: string; excerpt: string }> = []
        let confidence = 'medium'

        if (result.success) {
          let parsed = result?.response?.result
          if (typeof parsed === 'string') {
            parsed = parseLLMJson(parsed)
          }

          answer = parsed?.answer || result?.response?.message || 'No answer available.'
          sources = Array.isArray(parsed?.sources) ? parsed.sources : []
          confidence = parsed?.confidence || 'medium'
        } else {
          answer = result?.error || result?.response?.message || 'Sorry, an error occurred. Please try again.'
        }

        const assistantMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: answer,
          sources,
          confidence,
          timestamp: new Date(),
        }

        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  messages: [...c.messages, assistantMsg],
                  updatedAt: new Date(),
                  sessionId: result?.session_id ?? c.sessionId,
                }
              : c
          )
        )
      } catch {
        const errorMsg: Message = {
          id: generateId(),
          role: 'assistant',
          content: 'An unexpected error occurred. Please try again.',
          confidence: 'low',
          timestamp: new Date(),
        }
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? { ...c, messages: [...c.messages, errorMsg], updatedAt: new Date() }
              : c
          )
        )
      } finally {
        setLoading(false)
      }
    },
    [loading, useSampleData, conversations, activeConversationId, createNewConversation]
  )

  const handleSuggestedClick = useCallback(
    (question: string) => {
      if (useSampleData) return
      handleSend(question)
    },
    [useSampleData, handleSend]
  )

  const displayedConversations = useSampleData ? [SAMPLE_CONVERSATION] : conversations

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="h-screen flex bg-[hsl(0,0%,100%)] text-[hsl(222,47%,11%)] font-sans">
        {/* Sidebar */}
        <Sidebar
          conversations={displayedConversations}
          activeConversationId={useSampleData ? 'sample-conv' : activeConversationId}
          sidebarOpen={sidebarOpen}
          onNewChat={handleNewChat}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={handleDeleteConversation}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col h-full min-w-0">
          {/* Header Bar */}
          <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-[hsl(214,32%,91%)] bg-white/80 backdrop-blur-[16px]">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen((prev) => !prev)}
                className="text-[hsl(215,16%,47%)] hover:text-[hsl(222,47%,11%)]"
              >
                <HiBars3 className="w-5 h-5" />
              </Button>
              <h1 className="text-sm font-semibold text-[hsl(222,47%,11%)] tracking-[-0.02em] hidden sm:block">
                Internal Knowledge
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="sample-toggle"
                  checked={useSampleData}
                  onCheckedChange={(checked) => {
                    setUseSampleData(checked)
                    if (!checked) {
                      setActiveConversationId(conversations[0]?.id ?? null)
                    }
                  }}
                  className="scale-90"
                />
                <Label htmlFor="sample-toggle" className="text-xs text-[hsl(215,16%,47%)] cursor-pointer select-none">
                  Sample Data
                </Label>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setKnowledgePanelOpen(true)}
                className="rounded-[10px] border-[hsl(214,32%,91%)] text-[hsl(222,47%,11%)] hover:bg-[hsl(210,40%,96%)] text-xs gap-1.5"
              >
                <HiCloudArrowUp className="w-4 h-4" />
                <span className="hidden sm:inline">Knowledge Base</span>
              </Button>
            </div>
          </header>

          {/* Chat Area */}
          <ChatArea
            messages={displayedMessages}
            loading={loading}
            inputValue={inputValue}
            onInputChange={setInputValue}
            onSend={handleSend}
            onSuggestedClick={handleSuggestedClick}
          />
        </div>

        {/* Knowledge Base Panel */}
        <KnowledgePanel
          ragId={RAG_ID}
          isOpen={knowledgePanelOpen}
          onClose={() => setKnowledgePanelOpen(false)}
        />
      </div>
    </ErrorBoundary>
  )
}
