import { useState, useEffect } from 'react'
import { analyticsApi } from '../services/api'
import { BarChart2, FileText, Search, Zap, Clock, TrendingUp, Loader2 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'

const PIE_COLORS = ['#4f62f3', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899']

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsApi.dashboard().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
    </div>
  )

  if (!data) return null
  const { overview, queries_over_time, document_types, recent_queries, top_documents } = data

  const stats = [
    { label: 'Documents', value: overview.total_documents, icon: FileText, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Total Queries', value: overview.total_queries, icon: Search, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Chunks Indexed', value: overview.total_chunks.toLocaleString(), icon: Zap, color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Avg Latency', value: `${overview.avg_latency_ms}ms`, icon: Clock, color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Performance insights for your document workspace</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Queries over time */}
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-500" /> Queries over time
          </h2>
          {queries_over_time.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={queries_over_time}>
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="queries" stroke="#4f62f3" strokeWidth={2} dot={{ r: 3, fill: '#4f62f3' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-slate-400 text-center py-12">No query data yet</p>}
        </div>

        {/* Document types */}
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-500" /> Document types
          </h2>
          {document_types.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={document_types} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={70}>
                    {document_types.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {document_types.map((t, i) => (
                  <div key={t.type} className="flex items-center gap-2 text-sm">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-slate-600 dark:text-slate-300 capitalize">{t.type}</span>
                    <span className="text-slate-400 ml-auto">{t.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <p className="text-sm text-slate-400 text-center py-12">No documents uploaded yet</p>}
        </div>

        {/* Top documents */}
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Most queried documents</h2>
          {top_documents.length > 0 ? (
            <div className="space-y-3">
              {top_documents.map(doc => (
                <div key={doc.id} className="flex items-center gap-3">
                  <span className="text-lg">📄</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{doc.filename}</p>
                    <p className="text-xs text-slate-400">{doc.query_count} queries · {doc.domain}</p>
                  </div>
                  <div className="text-sm font-bold text-brand-500">{doc.query_count}</div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400 text-center py-8">No queries yet</p>}
        </div>

        {/* Recent queries */}
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Recent queries</h2>
          {recent_queries.length > 0 ? (
            <div className="space-y-3">
              {recent_queries.map((q, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/40">
                  <p className="text-sm text-slate-700 dark:text-slate-200 mb-1.5">{q.question}</p>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{q.latency_ms}ms</span>
                    <span>Confidence: {(q.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400 text-center py-8">No queries yet</p>}
        </div>
      </div>
    </div>
  )
}
