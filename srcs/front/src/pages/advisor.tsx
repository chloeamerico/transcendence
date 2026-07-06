import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import LoginModal from '../components/pop_up/pls_log'
import { useUser } from '../context/UserContext'
import { useNavigate } from 'react-router-dom';

interface llmConversation {
  id: number
  title: string
  messages: string[]
}

const INITIAL_CONVERSATIONS: llmConversation[] = []

function ConversationItem({ conv, isActive, onClick, onDelete, onRename }: any) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(conv.title)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isEditing])

  const startEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    setEditValue(conv.title)
    setIsEditing(true)
  }

  const commitEdit = () => {
    const trimmed = editValue.trim()
    if (trimmed && trimmed !== conv.title) {
      onRename(conv.id, trimmed)
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commitEdit()
    if (e.key === 'Escape') setIsEditing(false)
  }

  return (
    <button
      onClick={onClick}
      className={`group w-full text-left px-3 py-2.5 rounded-xl transition-colors flex items-center gap-2
      ${isActive ? 'bg-gray-200 text-gray-900' : 'text-gray-600 hover:bg-gray-100'}`}
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0 fill-none stroke-current stroke-2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeLinejoin="round" />
      </svg>

      {isEditing ? (
        <input
          ref={inputRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 bg-transparent text-sm text-gray-900 focus:outline-none min-w-0"
        />
      ) : (
        <span className="flex-1 truncate text-sm">{conv.title}</span>
      )}

      <div className="flex items-center gap-0.5">
        {/* Bouton crayon */}
        <span
          onClick={startEdit}
          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-gray-300 transition-opacity"
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current stroke-2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </span>

        {/* Bouton croix */}
        <span
          onClick={(e) => { e.stopPropagation(); onDelete(conv.id) }}
          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-gray-300 transition-opacity"
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current stroke-2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </span>
      </div>
    </button>
  )
}

// function TypingIndicator() {
//   return (
//     <div className="flex gap-3 items-end">
//       <div className="w-8 h-8 flex items-center justify-center">
//         <svg
//           className="w-5 h-5 animate-spin text-[#474747ef]"
//           viewBox="0 0 24 24"
//           fill="none"
//         >
//           {/* Arc de fond */}
//           <circle
//             cx="12" cy="12" r="10"
//             stroke="currentColor"
//             strokeWidth="3"
//             className="opacity-20"
//           />
//           {/* Arc animé */}
//           <path
//             d="M12 2a10 10 0 0 1 10 10"
//             stroke="currentColor"
//             strokeWidth="3"
//             strokeLinecap="round"
//           />
//         </svg>
//       </div>
//     </div>
//   )
// }

function Advisor() {
  const { t } = useTranslation()
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [conversations, setConversations] = useState<llmConversation[]>(INITIAL_CONVERSATIONS)
  const [activeId, setActiveId] = useState<number>(0)
  const [isOpenPopup, setIsOpenPopup] = useState<boolean>(false)
  const [isApiActive, setIsApiActive] = useState<boolean>(true)
  const activeConv = conversations.find((c) => c.id === activeId)
  const bottomRef = useRef<HTMLDivElement>(null)
  const {loading} = useUser()
  const navigate = useNavigate();

  useEffect(() => {
    if (!isApiActive) {
      const timer = setTimeout(() => {
        navigate('/')      
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isApiActive])

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('/back/get_llm_data', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'X-id': 'front',
        },
      })
      if (res.status === 401)
          setIsOpenPopup(true)
      if (!res.ok) return

      const data = (await res.json()) as {
        message: string
        conv: llmConversation[]
        type: string
      }
      setConversations(data.conv ?? [])
      if (data.type === 'any') {
        setIsOpenPopup(true)
        setActiveId(data.conv[0].id)
      }
    }
    if (!loading)
      fetchData()
  }, [loading])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConv?.messages])

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }
  const pop_upClick = async () => {
    setIsOpenPopup(false)
  }

  const deleteConversation = async (id: number) => {
    const res = await fetch('/back/remove_chat', {
      method: "POST",
      headers: {
        "X-id": "front",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chatId: id
      })
    })
    if (!res.ok) return;
    setConversations(prev => prev.filter(conv => conv.id !== id))
    setActiveId(0);
  }
  const renameConversation = async (id: number, trimmed:string) => {
    setConversations(prev => 
      prev.map(conv => 
        conv.id === id
          ? {...conv, title: trimmed}
          : conv
      )
    )
    const res = await fetch('/back/change_chat_title', {
      method: "POST",
      headers: {
        "X-id": "front",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chatId: id,
        newTitle: trimmed
      })
    })
    if (!res.ok) return;
  }
  
  const handleSend = async () => {
    if (isLoading || !isApiActive) return
    setIsLoading(true)
    const userMessage = input
    setInput('')

    // --- Créer la conv si besoin ---
    let convId = activeId
    if (activeId === 0) {
      const res = await fetch('/back/create_llm_chat', {
        method: 'POST',
        headers: { 'X-id': 'front', 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: "New Conversation" })
      })
      if (!res.ok) { setIsLoading(false); return }

      const data = await res.json() as { title: string; convId: number }
      convId = data.convId

      setConversations(prev => [...prev, { id: convId, title: data.title, messages: [userMessage] }])
      setActiveId(convId)
    } else {
      // Ajouter le message user immédiatement
      setConversations(prev =>
        prev.map(c => c.id === activeId ? { ...c, messages: [...c.messages, userMessage] } : c)
      )
    }

    // --- Appel streaming ---
    const res = await fetch('/back/update_llm_chats', {
      method: 'POST',
      headers: { 'X-id': 'front', 'Content-Type': 'application/json' },
      body: JSON.stringify({ convId, message: userMessage }),
    })

    if (res.status === 500) { setIsApiActive(false); setIsLoading(false); return }
    if (!res.ok) { setIsLoading(false); return }

    // Ajouter un message vide pour l'IA qu'on va remplir token par token
    setConversations(prev =>
      prev.map(c => c.id === convId ? { ...c, messages: [...c.messages, ''] } : c)
    )

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })

      for (const line of chunk.split('\n')) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6).trim()
        if (data === '[DONE]') continue
        try {
          const json = JSON.parse(data)
          const token = json.choices?.[0]?.delta?.content
          if (!token) continue

          // Append le token sur le dernier message (le message IA en cours)
          setConversations(prev =>
            prev.map(c => {
              if (c.id !== convId) return c
              const msgs = [...c.messages]
              msgs[msgs.length - 1] += token  // dernier msg = réponse IA
              return { ...c, messages: msgs }
            })
          )
        } catch {}
      }
    }

    setIsLoading(false)
  }

  const newConversation = async () => {
    const res = await fetch('/back/create_llm_chat', {
      method: 'POST',
      headers: {
        'X-id': 'front',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: "New Conversation"
      })
    })
    if (res.status === 401)
      setIsOpenPopup(true)
    if (!res.ok) return

    const { title, convId } = (await res.json()) as {
      title: string
      convId: number
    }

    const newconv: llmConversation = {
      id: convId,
      title,
      messages: [],
    }

    setConversations((prev) => [...prev, newconv])
    setActiveId(convId)
  }
  return (
  <>
    <main className="flex min-h-[calc(100dvh-65px)] font-sans text-gray-900">
      <div className="flex flex-col flex-1 min-w-0">
        {activeId === 0 ? (
          <div className="flex-1 flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-3xl flex flex-col gap-10">
              <h1 className="text-center font-prompt">
                <span className="block text-3xl font-bold text-gray-900 leading-tight">
                  {t('advisor.titre')}
                </span>
                <span className="block mx-auto mt-3 h-0.5 w-10 rounded-full bg-indigo-500" />
              </h1>

              <div className="flex items-end gap-2 bg-white border border-gray-300 rounded-2xl px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-300 focus-within:border-indigo-400 transition-shadow">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t('advisor.input_placeholder')}
                  rows={1}
                  className="flex-1 resize-none bg-transparent text-sm text-gray-800 placeholder-gray-400 focus:outline-none leading-relaxed py-2"
                />

                <button
                  onClick={handleSend}
                  disabled={isLoading}
                  className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 transition-all hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 fill-none stroke-current stroke-2"
                  >
                    <line x1="12" y1="19" x2="12" y2="5" />
                    <polyline points="5 12 12 5 19 12" />
                  </svg>
                </button>
              </div>

              <p className="text-center text-sm text-gray-500 leading-relaxed font-['Prompt'] max-w-md mx-auto">
                {t('advisor.description')}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-6">
              <div className="max-w-5xl mx-auto flex flex-col gap-4">
                {activeConv?.messages.map((msg, i) => {
                  const isUser = i % 2 === 0

                  return (
                    <div
                      key={i}
                      className={`flex gap-3 items-end min-w-0 ${isUser ? 'flex-row-reverse' : ''}`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${
                          isUser
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-gray-100 text-[#474747ef]'
                        }`}
                      >
                        {isUser ? 'U' : 'AI'}
                      </div>

                      <div
                        className={`max-w-[85%] md:max-w-[70%] min-w-0 px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words overflow-hidden ${
                          isUser
                            ? 'bg-indigo-600 text-white rounded-br-sm'
                            : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                        }`}
                      >
                        {msg}
                      </div>
                    </div>
                  )
                })}

                {/* {isLoading && (
                  <div className="flex gap-3 items-end min-w-0">
                    <div className="max-w-[85%] md:max-w-[70%] min-w-0 px-4 py-2.5 whitespace-pre-wrap overflow-hidden text-gray-800">
                      <TypingIndicator />
                    </div>
                  </div>
                )} */}
              </div>

              <div ref={bottomRef} />
            </div>

            <div className="px-4 pb-4 mb-2">
              <div className="max-w-2xl mx-auto pt-3">
                <div className="flex items-end gap-2 bg-white border border-gray-300 rounded-2xl px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-300 focus-within:border-indigo-400 transition-shadow">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={t('advisor.input_placeholder')}
                    rows={1}
                    className="flex-1 resize-none bg-transparent text-sm text-gray-800 placeholder-gray-400 focus:outline-none leading-relaxed py-1"
                  />

                  <button
                    onClick={handleSend}
                    disabled={isLoading}
                    className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 transition-all hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 fill-none stroke-current stroke-2"
                    >
                      <line x1="12" y1="19" x2="12" y2="5" />
                      <polyline points="5 12 12 5 19 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <aside className="hidden md:flex flex-col bg-gray-100 border-l border-gray-200 transition-all duration-200 flex-shrink-0 w-64">
        <div className="p-3 border-b border-gray-200 flex items-center justify-between">
          <span className="font-semibold text-sm text-gray-700">
            Conversations
          </span>

          <button
            onClick={newConversation}
            className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors text-gray-600"
          >
            +
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-0.5">
          {conversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conv={conv}
              isActive={conv.id === activeId}
              onClick={() => setActiveId(conv.id)}
              onDelete={deleteConversation}
              onRename={renameConversation}
            />
          ))}
        </div>
      </aside>
    </main>

    <LoginModal
      isOpen={isOpenPopup}
      onClose={pop_upClick}
    />
    {!isApiActive && (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white rounded-3xl p-8 shadow-xl flex flex-col gap-5 max-w-sm w-full mx-4">
          <p className="font-prompt font-semibold text-dark-grey text-lg">
            {t('advisor.api_key.error')}
          </p>
        </div>
      </div>
    )}
  </>
  )
}

export default Advisor