import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, FileText, Loader2, Trash2, RefreshCw, FolderPlus, Search, Filter, CheckCircle, AlertCircle, Clock, ChevronRight, Plus, X, Folder } from 'lucide-react'
import { documentsApi, workspacesApi } from '../services/api'
import { useDropzone } from 'react-dropzone'
import { formatDistanceToNow } from 'date-fns'

const FILE_ICONS = { pdf: '📄', docx: '📝', doc: '📝', pptx: '📊', ppt: '📊', xlsx: '📈', xls: '📈', csv: '📋', txt: '📃', md: '📃' }
const DOMAIN_COLORS = {
  legal: 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
  financial: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
  academic: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
  medical: 'bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400',
  hr: 'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  technical: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-400',
  general: 'bg-slate-50 text-slate-600 dark:bg-slate-700/40 dark:text-slate-400',
}

export default function Dashboard() {
  const [docs, setDocs] = useState([])
  const [workspaces, setWorkspaces] = useState([])
  const [activeWs, setActiveWs] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState([])
  const [search, setSearch] = useState('')
  const [showNewWs, setShowNewWs] = useState(false)
  const [newWsName, setNewWsName] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const navigate = useNavigate()
  const pollRef = useRef(null)

  const loadData = async () => {
    try {
      const [docsRes, wsRes] = await Promise.all([
        documentsApi.list(activeWs),
        workspacesApi.list()
      ])
      setDocs(docsRes.data)
      setWorkspaces(wsRes.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [activeWs])

  // Poll for processing documents
  useEffect(() => {
    const hasProcessing = docs.some(d => d.status === 'processing' || d.status === 'parsing' || d.status === 'chunking' || d.status === 'indexing' || d.status === 'analyzing')
    if (hasProcessing) {
      pollRef.current = setTimeout(loadData, 3000)
    }
    return () => clearTimeout(pollRef.current)
  }, [docs])

  const onDrop = async (files) => {
    for (const file of files) {
      const id = Date.now() + Math.random()
      setUploading(u => [...u, { id, name: file.name, progress: 0 }])
      try {
        const fd = new FormData()
        fd.append('file', file)
        if (activeWs) fd.append('workspace_id', activeWs)
        await documentsApi.upload(fd, (p) => {
          setUploading(u => u.map(x => x.id === id ? { ...x, progress: p } : x))
        })
        setUploading(u => u.filter(x => x.id !== id))
        loadData()
      } catch (err) {
        setUploading(u => u.filter(x => x.id !== id))
        alert(`Upload failed: ${err.response?.data?.detail || err.message}`)
      }
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, multiple: true,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'], 'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'text/csv': ['.csv'], 'text/plain': ['.txt'], 'text/markdown': ['.md'] }
  })

  const deleteDoc = async (id, e) => {
    e.stopPropagation()
    if (!confirm('Delete this document? This cannot be undone.')) return
    setDeletingId(id)
    try { await documentsApi.delete(id); setDocs(d => d.filter(x => x.id !== id)) }
    catch { alert('Delete failed') }
    finally { setDeletingId(null) }
  }

  const createWorkspace = async () => {
    if (!newWsName.trim()) return
    try {
      const { data } = await workspacesApi.create({ name: newWsName.trim() })
      setWorkspaces(w => [data, ...w])
      setNewWsName(''); setShowNewWs(false)
    } catch { alert('Failed to create workspace') }
  }

  const filtered = docs.filter(d => d.original_filename?.toLowerCase().includes(search.toLowerCase()))

  const StatusBadge = ({ status }) => {
    if (status === 'ready') return <span className="badge bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"><CheckCircle className="w-3 h-3" /> Ready</span>
    if (status === 'failed') return <span className="badge bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400"><AlertCircle className="w-3 h-3" /> Failed</span>
    return <span className="badge bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 animate-pulse-slow"><Loader2 className="w-3 h-3 animate-spin" /> Processing</span>
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Documents</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{docs.length} document{docs.length !== 1 ? 's' : ''} · {docs.filter(d => d.status === 'ready').length} ready</p>
        </div>
        <button onClick={() => setShowNewWs(true)} className="btn-secondary">
          <FolderPlus className="w-4 h-4" /> New workspace
        </button>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar: Workspaces */}
        <div className="lg:col-span-1">
          <div className="card p-4">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Workspaces</div>
            <div className="space-y-1">
              <button onClick={() => setActiveWs(null)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all ${!activeWs ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}>
                <FileText className="w-4 h-4" /> All documents
                <span className="ml-auto text-xs">{docs.length}</span>
              </button>
              {workspaces.map(ws => (
                <button key={ws.id} onClick={() => setActiveWs(ws.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all ${activeWs === ws.id ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}>
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: ws.color }} />
                  <span className="truncate">{ws.name}</span>
                  <span className="ml-auto text-xs">{ws.document_count || 0}</span>
                </button>
              ))}
            </div>

            {/* New workspace form */}
            {showNewWs && (
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                <input value={newWsName} onChange={e => setNewWsName(e.target.value)} onKeyDown={e => e.key === 'Enter' && createWorkspace()}
                  placeholder="Workspace name" className="input text-xs mb-2" autoFocus />
                <div className="flex gap-2">
                  <button onClick={createWorkspace} className="btn-primary text-xs py-1.5 flex-1 justify-center">Create</button>
                  <button onClick={() => setShowNewWs(false)} className="btn-secondary text-xs py-1.5 px-2"><X className="w-3 h-3" /></button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main content */}
        <div className="lg:col-span-3 space-y-4">
          {/* Upload zone */}
          <div {...getRootProps()}
            className={`card p-6 border-2 border-dashed cursor-pointer transition-all duration-200 ${isDragActive ? 'border-brand-400 bg-brand-50 dark:bg-brand-900/10 shadow-glow' : 'border-slate-200 dark:border-slate-700 hover:border-brand-300 dark:hover:border-brand-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
            <input {...getInputProps()} />
            <div className="flex flex-col items-center text-center py-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-all ${isDragActive ? 'bg-brand-100 dark:bg-brand-900/30' : 'bg-slate-100 dark:bg-slate-700/50'}`}>
                <Upload className={`w-6 h-6 ${isDragActive ? 'text-brand-500' : 'text-slate-400'}`} />
              </div>
              <p className="font-medium text-slate-700 dark:text-slate-200 text-sm">
                {isDragActive ? 'Drop files here' : 'Drag & drop documents, or click to browse'}
              </p>
              <p className="text-xs text-slate-400 mt-1">PDF, DOCX, PPTX, XLSX, CSV, TXT — up to 50MB</p>
            </div>
          </div>

          {/* Upload progress */}
          {uploading.map(u => (
            <div key={u.id} className="card px-4 py-3 flex items-center gap-3">
              <Loader2 className="w-4 h-4 text-brand-500 animate-spin flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{u.name}</div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1 mt-1.5">
                  <div className="bg-brand-500 h-1 rounded-full transition-all" style={{ width: `${u.progress}%` }} />
                </div>
              </div>
              <span className="text-xs text-slate-400 flex-shrink-0">{u.progress}%</span>
            </div>
          ))}

          {/* Search */}
          {docs.length > 0 && (
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search documents..." className="input pl-10" />
            </div>
          )}

          {/* Document list */}
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="card p-4 h-20 shimmer" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-4xl mb-3">📂</div>
              <p className="font-medium text-slate-700 dark:text-slate-200 mb-1">
                {search ? 'No documents match your search' : 'No documents yet'}
              </p>
              <p className="text-sm text-slate-400">
                {search ? 'Try a different search term' : 'Upload a document above to get started'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map(doc => (
                <div key={doc.id}
                  onClick={() => doc.status === 'ready' && navigate(`/app/doc/${doc.id}`)}
                  className={`card px-4 py-3.5 flex items-center gap-4 group transition-all duration-150 ${doc.status === 'ready' ? 'hover:shadow-card-hover cursor-pointer' : 'opacity-80'}`}>
                  <div className="text-2xl flex-shrink-0">{FILE_ICONS[doc.file_type] || '📄'}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="font-medium text-slate-900 dark:text-white text-sm truncate">{doc.original_filename}</span>
                      <StatusBadge status={doc.status} />
                      {doc.domain && doc.domain !== 'general' && (
                        <span className={`badge text-xs ${DOMAIN_COLORS[doc.domain] || DOMAIN_COLORS.general}`}>{doc.domain}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      {doc.page_count > 0 && <span>{doc.page_count} pages</span>}
                      {doc.chunk_count > 0 && <span>{doc.chunk_count} chunks</span>}
                      <span>{formatDistanceToNow(new Date(doc.uploaded_at), { addSuffix: true })}</span>
                      {doc.processing_time > 0 && <span>{doc.processing_time}s to process</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => deleteDoc(doc.id, e)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors">
                      {deletingId === doc.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                    {doc.status === 'ready' && <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
