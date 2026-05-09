import { Link } from 'react-router-dom'
import { Brain, Search, FileText, Zap, Shield, BarChart3, ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react'

const features = [
  { icon: FileText, title: 'Multi-Format Ingestion', desc: 'PDF, DOCX, PPTX, XLSX, CSV, TXT — even scanned documents via OCR', color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
  { icon: Search, title: 'Hybrid Search', desc: 'Vector + BM25 with Reciprocal Rank Fusion for dramatically better retrieval', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
  { icon: Brain, title: 'Multi-LLM Router', desc: 'Gemini Flash, Groq Llama, local Ollama — auto-routes for speed and quality', color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
  { icon: Zap, title: 'Cited Answers', desc: 'Every claim linked to exact source chunk with page numbers and highlighted text', color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' },
  { icon: BarChart3, title: 'Deep Analytics', desc: 'Query frequency, latency trends, confidence scores, LLM performance', color: 'text-rose-500 bg-rose-50 dark:bg-rose-900/20' },
  { icon: Shield, title: 'Enterprise Security', desc: 'JWT auth, AES-256 encryption, local Ollama mode for air-gapped operation', color: 'text-teal-500 bg-teal-50 dark:bg-teal-900/20' },
]

const steps = [
  { num: '01', title: 'Upload Documents', desc: 'Drag & drop any file type. Auto-processing pipeline starts immediately.' },
  { num: '02', title: 'AI Analyses', desc: 'Smart chunking, hybrid indexing, entity extraction, and summary generation.' },
  { num: '03', title: 'Ask Anything', desc: 'Get cited answers with source page numbers. Cross-document analysis.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 overflow-x-hidden">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow-sm">
              <span className="text-lg">📚</span>
            </div>
            <span className="font-bold text-slate-900 dark:text-white text-lg">GK IntelliDocs</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-primary">Get started free <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-24 pb-20 px-6 text-center overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[800px] h-[400px] bg-brand-400/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto animate-slide-up">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-700/50 text-brand-600 dark:text-brand-400 text-xs font-medium mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
            Industry-grade RAG • Hybrid Search • Multi-LLM
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-slate-900 dark:text-white leading-[1.1] tracking-tight mb-6">
            Documents that<br />
            <span className="text-brand-500">think with you</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload any document. Ask anything. Get cited answers with exact source references.
            Built with hybrid search, multi-LLM routing, and enterprise-grade security.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/register" className="btn-primary text-base px-6 py-3">
              Start for free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-6 py-3">
              Sign in
            </Link>
          </div>

          <p className="mt-4 text-xs text-slate-400">No credit card required · Supports PDF, DOCX, PPTX, XLSX and more</p>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-slate-900 dark:text-white mb-12">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.num} className="relative">
                <div className="text-6xl font-bold text-slate-100 dark:text-slate-800 mb-4 font-mono">{s.num}</div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{s.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-slate-900 dark:text-white mb-4">Built for real work</h2>
          <p className="text-slate-500 dark:text-slate-400 text-center mb-12 max-w-xl mx-auto">
            Every layer designed to separate GK IntelliDocs from amateur RAG projects.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card p-6 hover:shadow-card-hover transition-all duration-200">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center card p-12">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Ready to transform your documents?</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8">Start asking questions. Get cited answers. Built for serious work.</p>
          <Link to="/register" className="btn-primary text-base px-8 py-3">
            Get started free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 dark:border-slate-800 py-8 px-6 text-center text-sm text-slate-400">
        <p>GK IntelliDocs — Industry-grade document intelligence. Built with FastAPI + React + ChromaDB.</p>
      </footer>
    </div>
  )
}
