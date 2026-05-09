import { useState, useEffect } from 'react'
import { queryApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { CheckCircle2, AlertCircle, Moon, Sun, User, Key, Info } from 'lucide-react'

export default function Settings() {
  const { user } = useAuth()
  const { dark, toggle } = useTheme()
  const [llms, setLlms] = useState([])

  useEffect(() => {
    queryApi.llms().then(r => setLlms(r.data)).catch(() => {})
  }, [])

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Configure your GK IntelliDocs instance</p>
      </div>

      {/* Profile */}
      <div className="card p-6">
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-brand-500" /> Profile
        </h2>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center">
            <span className="text-brand-600 dark:text-brand-400 text-2xl font-bold">
              {user?.username?.[0]?.toUpperCase()}
            </span>
          </div>
          <div>
            <div className="font-semibold text-slate-900 dark:text-white">{user?.full_name || user?.username}</div>
            <div className="text-sm text-slate-400">{user?.email}</div>
            <div className="text-xs text-slate-400 mt-0.5">@{user?.username}</div>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="card p-6">
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Dark mode</p>
            <p className="text-xs text-slate-400 mt-0.5">Toggle between light and dark themes</p>
          </div>
          <button onClick={toggle}
            className={`relative w-12 h-6 rounded-full transition-colors ${dark ? 'bg-brand-500' : 'bg-slate-200'}`}>
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${dark ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>

      {/* LLM Status */}
      <div className="card p-6">
        <h2 className="font-semibold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
          <Key className="w-4 h-4 text-brand-500" /> LLM Configuration
        </h2>
        <p className="text-xs text-slate-400 mb-4">Configure API keys in the backend <code className="font-mono bg-slate-100 dark:bg-slate-700 px-1 rounded">.env</code> file</p>
        <div className="space-y-3">
          {llms.map(llm => (
            <div key={llm.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/40">
              {llm.status === 'available' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-white">{llm.name}</p>
                <p className="text-xs text-slate-400">{llm.provider}</p>
              </div>
              <span className={`badge text-xs ${llm.status === 'available' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'}`}>
                {llm.status === 'available' ? 'Active' : llm.status === 'no_key' ? 'No API key' : 'Check if running'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="card p-6">
        <h2 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Info className="w-4 h-4 text-brand-500" /> About GK IntelliDocs
        </h2>
        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <p>Version 1.0.0 — Industry-grade RAG document intelligence platform</p>
          <p>Built with FastAPI · React · ChromaDB · Sentence-Transformers</p>
          <div className="pt-2 grid grid-cols-2 gap-2 text-xs text-slate-400">
            {[['Backend', 'FastAPI + SQLite'], ['Vector DB', 'ChromaDB (persistent)'], ['Search', 'Hybrid (Vector + BM25)'], ['Embeddings', 'Sentence-Transformers'], ['Auth', 'JWT Bearer'], ['Frontend', 'React + Tailwind']].map(([k, v]) => (
              <div key={k}><span className="font-medium text-slate-500 dark:text-slate-400">{k}:</span> {v}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
