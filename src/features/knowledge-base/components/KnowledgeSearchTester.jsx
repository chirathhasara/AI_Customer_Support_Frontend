import { useState } from 'react'
import { Search, Sparkles } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import ErrorBanner from '../../../components/feedback/ErrorBanner'
import { getApiErrorMessage } from '../../../lib/formatters'
import { knowledgeApi } from '../api/knowledgeApi'

export default function KnowledgeSearchTester() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [driver, setDriver] = useState(null)
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setError('')
    try {
      const res = await knowledgeApi.search(query.trim(), 4)
      setResults(res.data || [])
      setDriver(res.driver || null)
      setSearched(true)
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Semantic search failed. Confirm GEMINI_API_KEY is configured in backend .env.',
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="space-y-4 border-ai-200 bg-ai-50/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-ai-600">
          <Sparkles className="h-4 w-4" />
          <h2 className="text-sm font-semibold">Test RAG Semantic Retrieval</h2>
        </div>
        {driver && <Badge tone="violet">Engine: {driver}</Badge>}
      </div>

      <form onSubmit={handleSearch} className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a sample customer question (e.g., paid subscription but invoice unpaid)..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-ai-600 focus:outline-none focus:ring-2 focus:ring-ai-600/20"
          />
        </div>
        <Button type="submit" disabled={loading || !query.trim()}>
          {loading ? 'Searching...' : 'Search Docs'}
        </Button>
      </form>

      <ErrorBanner message={error} />

      {searched && !loading && results.length === 0 && (
        <p className="text-xs text-slate-500">
          No matching indexed chunks found for your company.
        </p>
      )}

      {results.length > 0 && (
        <div className="space-y-2.5">
          {results.map((item) => (
            <div
              key={item.chunk_id}
              className="rounded-lg border border-ai-200 bg-white p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  {item.document_title}{' '}
                  <span className="font-mono font-normal text-slate-400">
                    v{item.version} • chunk #{item.chunk_index}
                  </span>
                </span>
                <Badge tone="emerald">{Math.round(item.similarity * 100)}% match</Badge>
              </div>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-700">
                {item.chunk_text}
              </p>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
