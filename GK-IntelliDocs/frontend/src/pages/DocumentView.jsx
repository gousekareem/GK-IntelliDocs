import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { documentsApi, queryApi } from '../services/api'
import { ArrowLeft, Send, Loader2, ThumbsUp, ThumbsDown, Copy, CheckCircle2, FileText, Network, Lightbulb, BookOpen, Users, MapPin, Calendar, DollarSign, Code, RefreshCw, ChevronDown, ChevronUp, Sparkles, Bot } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import KnowledgeGraph from '../components/KnowledgeGraph/KnowledgeGraph'

const ENTITY_ICONS = { people: Users, organizations: '🏢', locations: MapPin, dates: Calendar, amounts: DollarSign, laws_clauses: BookOpen, technologies: Code }
const ENTITY_COLORS = {
  people: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  organizations: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  locations: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  dates: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  amounts: 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  laws_clauses: 'bg-slate-50 dark:bg-slate-700/40 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600',
  technologies: 'bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
}

export default function DocumentView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [doc, setDoc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [asking, setAsking] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [selectedLLM, setSelectedLLM] = useState('')
  const [llms, setLlms] = useState([])
  const [activeTab, setActiveTab] = useState('chat')
  const [copiedId, setCopiedId] = useState(null)
  const [expandedSources, setExpandedSources] = useState({})
  const [graphData, setGraphData] = useState(null)
  const [loadingGraph, setLoadingGraph] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    loadDoc()
    loadHistory()
    queryApi.llms().then(r => setLlms(r.data)).catch(() => {})
  }, [id])

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, asking])

  const loadDoc = async () => {
    try {
      const { data } = await documentsApi.get(id)
      setDoc(data)
    } catch { navigate('/app') }
    finally { setLoading(false) }
  }

  const loadHistory = async () => {
    try {
      const { data } = await queryApi.history(id)
      if (data.length > 0) {
        const msgs = []
        data.forEach(q => {
          msgs.push({ role: 'user', content: q.question, id: `u-${q.id}` })
          msgs.push({ role: 'assistant', content: q.answer, sources: q.sources, id: `a-${q.id}`, queryId: q.id, confidence: q.confidence_score, latency: q.latency_ms })
        })
        setMessages(msgs)
        if (data[0]?.session_id) setSessionId(data[0].session_id)
      }
    } catch {}
  }

  const loadGraph = async () => {
    setLoadingGraph(true)
    try {
      const { data } = await documentsApi.knowledgeGraph(id)
      setGraphData(data)
    } catch { setGraphData({ nodes: [], edges: [] }) }
    finally { setLoadingGraph(false) }
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (tab === 'graph' && !graphData) loadGraph()
  }

  const ask = async (question = input.trim()) => {
    if (!question || asking) return
    setInput('')
    const userMsg = { role: 'user', content: question, id: `u-${Date.now()}` }
    setMessages(m => [...m, userMsg])
    setAsking(true)

    try {
      const { data } = await queryApi.ask({ question, document_id: parseInt(id), llm: selectedLLM || undefined, session_id: sessionId })
      if (!sessionId) setSessionId(data.session_id)
      setMessages(m => [...m, {
        role: 'assistant', content: data.answer, sources: data.sources,
        id: `a-${Date.now()}`, queryId: data.query_id,
        confidence: data.confidence, latency: data.latency_ms, llm: data.llm_used
      }])
    } catch (err) {
      setMessages(m => [...m, { role: 'assistant', content: `Error: ${err.response?.data?.detail || err.message}`, id: `e-${Date.now()}`, error: true }])
    } finally { setAsking(false) }
  }

  const copyText = (text, id) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id); setTimeout(() => setCopiedId(null), 2000)
  }

  const sendFeedback = async (queryId, value) => {
    try { await queryApi.feedback(queryId, value) } catch {}
  }

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
    </div>
  )

  if (!doc) return null

  const entities = doc.entities || {}
  const hasEntities = Object.values(entities).some(arr => arr?.length > 0)
  const tabs = [
    { id: 'chat', label: 'Chat', icon: Bot },
    { id: 'summary', label: 'Summary', icon: FileText },
    { id: 'entities', label: 'Entities', icon: Users },
    { id: 'graph', label: 'Knowledge Graph', icon: Network },
  ]

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 bg-white dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700/60 flex-shrink-0">
        <button onClick={() => navigate('/app')} className="btn-ghost p-2">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-semibold text-slate-900 dark:text-white text-sm truncate">{doc.original_filename}</h1>
          <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
            <span>{doc.page_count} pages</span>
            <span>{doc.chunk_count} chunks</span>
            {doc.domain && doc.domain !== 'general' && <span className="capitalize">{doc.domain}</span>}
          </div>
        </div>
        {/* LLM selector */}
        <select value={selectedLLM} onChange={e => setSelectedLLM(e.target.value)}
          className="text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-400">
          <option value="">Auto LLM</option>
          {llms.filter(l => l.status === 'available').map(l => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 dark:border-slate-700/60 bg-white dark:bg-slate-800/60 flex-shrink-0 overflow-x-auto">
        {tabs.map(({ id: tid, label, icon: Icon }) => (
          <button key={tid} onClick={() => handleTabChange(tid)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-all whitespace-nowrap border-b-2 -mb-px ${activeTab === tid ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'}`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden">
        {/* CHAT TAB */}
        {activeTab === 'chat' && (
          <div className="flex flex-col h-full">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {messages.length === 0 && (
                <div className="max-w-2xl mx-auto pt-4">
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="w-8 h-8 text-brand-500" />
                    </div>
                    <h2 className="font-semibold text-slate-900 dark:text-white mb-1">Ask anything about this document</h2>
                    <p className="text-sm text-slate-400">Every answer comes with cited sources and page numbers</p>
                  </div>
                  {doc.suggested_questions?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Lightbulb className="w-3.5 h-3.5" /> Suggested questions
                      </p>
                      <div className="grid gap-2">
                        {doc.suggested_questions.map((q, i) => (
                          <button key={i} onClick={() => ask(q)}
                            className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand-300 dark:hover:border-brand-700 hover:bg-brand-50 dark:hover:bg-brand-900/10 text-sm text-slate-700 dark:text-slate-200 transition-all">
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 max-w-4xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse max-w-2xl' : ''}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                    </div>
                  )}
                  <div className={`flex-1 ${msg.role === 'user' ? 'flex justify-end' : ''}`}>
                    {msg.role === 'user' ? (
                      <div className="bg-brand-500 text-white px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed max-w-lg">
                        {msg.content}
                      </div>
                    ) : (
                      <div className={`card p-4 ${msg.error ? 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/10' : ''}`}>
                        <div className="answer-content prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-200 text-sm leading-relaxed">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>

                        {/* Sources */}
                        {msg.sources?.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                            <button onClick={() => setExpandedSources(s => ({ ...s, [msg.id]: !s[msg.id] }))}
                              className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors mb-2">
                              <FileText className="w-3.5 h-3.5" />
                              {msg.sources.length} source{msg.sources.length !== 1 ? 's' : ''}
                              {expandedSources[msg.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                            {expandedSources[msg.id] && (
                              <div className="space-y-2">
                                {msg.sources.map((src, i) => (
                                  <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-100 dark:border-slate-600">
                                    <div className="flex items-center gap-2 mb-1.5">
                                      <span className="badge bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-mono text-xs">Source {src.source_num}</span>
                                      <span className="text-xs text-slate-400">Page {src.page_num}</span>
                                      <span className="text-xs text-slate-400 ml-auto">Score: {(src.score * 100).toFixed(0)}%</span>
                                    </div>
                                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{src.text}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Footer actions */}
                        {!msg.error && (
                          <div className="mt-2 flex items-center gap-1 pt-2 border-t border-slate-50 dark:border-slate-700/50">
                            {msg.confidence > 0 && (
                              <span className="text-xs text-slate-400 mr-2">Confidence: {(msg.confidence * 100).toFixed(0)}%</span>
                            )}
                            {msg.latency > 0 && (
                              <span className="text-xs text-slate-400 mr-2">{msg.latency}ms</span>
                            )}
                            <div className="flex items-center gap-1 ml-auto">
                              <button onClick={() => copyText(msg.content, msg.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" title="Copy">
                                {copiedId === msg.id ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                              {msg.queryId && <>
                                <button onClick={() => sendFeedback(msg.queryId, 1)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors" title="Helpful">
                                  <ThumbsUp className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => sendFeedback(msg.queryId, -1)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors" title="Not helpful">
                                  <ThumbsDown className="w-3.5 h-3.5" />
                                </button>
                              </>}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {asking && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  </div>
                  <div className="card px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="typing-dot w-2 h-2 rounded-full bg-brand-400 inline-block" />
                      <span className="typing-dot w-2 h-2 rounded-full bg-brand-400 inline-block" />
                      <span className="typing-dot w-2 h-2 rounded-full bg-brand-400 inline-block" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex-shrink-0 px-6 py-4 bg-white dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-700/60">
              <div className="flex gap-3 items-end max-w-4xl mx-auto">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask() } }}
                  placeholder="Ask anything about this document... (Enter to send, Shift+Enter for newline)"
                  rows={1}
                  className="input flex-1 resize-none min-h-[44px] max-h-32 overflow-y-auto"
                  style={{ height: 'auto' }}
                />
                <button onClick={() => ask()} disabled={!input.trim() || asking}
                  className="btn-primary h-11 w-11 p-0 justify-center flex-shrink-0">
                  {asking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUMMARY TAB */}
        {activeTab === 'summary' && (
          <div className="p-6 overflow-y-auto h-full max-w-3xl mx-auto">
            <div className="space-y-6">
              {doc.summary && (
                <div className="card p-6">
                  <h2 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-brand-500" /> Executive Summary
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{doc.summary}</p>
                </div>
              )}
              {doc.key_points?.length > 0 && (
                <div className="card p-6">
                  <h2 className="font-semibold text-slate-900 dark:text-white mb-3">Key Points</h2>
                  <ul className="space-y-2">
                    {doc.key_points.map((p, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                        <span className="w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {!doc.summary && !doc.key_points?.length && (
                <div className="text-center py-12 text-slate-400">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>Summary not yet generated for this document.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ENTITIES TAB */}
        {activeTab === 'entities' && (
          <div className="p-6 overflow-y-auto h-full max-w-4xl mx-auto">
            {!hasEntities ? (
              <div className="text-center py-12 text-slate-400">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No entities extracted for this document.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(entities).map(([type, items]) => {
                  if (!items?.length) return null
                  return (
                    <div key={type} className="card p-5">
                      <h3 className="font-medium text-slate-900 dark:text-white mb-3 capitalize text-sm">{type.replace('_', ' ')}</h3>
                      <div className="flex flex-wrap gap-2">
                        {items.map((item, i) => (
                          <button key={i} onClick={() => { setActiveTab('chat'); setTimeout(() => ask(`Tell me more about "${item}" mentioned in this document`), 100) }}
                            className={`px-2.5 py-1 rounded-lg text-xs border font-medium transition-all hover:shadow-sm ${ENTITY_COLORS[type] || ENTITY_COLORS.laws_clauses}`}>
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* KNOWLEDGE GRAPH TAB */}
        {activeTab === 'graph' && (
          <div className="h-full">
            {loadingGraph ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 text-brand-500 animate-spin mx-auto mb-3" />
                  <p className="text-sm text-slate-400">Building knowledge graph...</p>
                </div>
              </div>
            ) : graphData ? (
              <KnowledgeGraph data={graphData} />
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
