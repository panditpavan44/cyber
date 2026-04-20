import { useState } from 'react'
import { Globe, Search, Zap } from 'lucide-react'
import apiClient from '../api/client'

export default function WebScanPage() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)

  const handleScan = async (e) => {
    e.preventDefault()
    if (!url) return
    
    setLoading(true)
    setError(null)
    setResults(null)

    try {
      // This just initiates the scan
      await apiClient.postWebsiteScan(url)
      
      // Poll for results
      setTimeout(fetchLatestResult, 3000)

    } catch (err) {
      console.error(err)
      setError('Failed to initiate scan.')
      setLoading(false)
    }
  }

  const fetchLatestResult = async () => {
    try {
        let parsedUrl = url;
        // User might not have entered http/https, which breaks new URL()
        if (!parsedUrl.startsWith('http://') && !parsedUrl.startsWith('https://')) {
            parsedUrl = 'https://' + parsedUrl;
        }
        const hostname = new URL(parsedUrl).hostname
        const data = await apiClient.getWebsiteScanResults(hostname)
        setResults(data)
    } catch (err) {
        console.error(err)
        setError('Could not fetch scan results.')
    } finally {
        setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Globe className="w-7 h-7 text-cyan-500" />
          Website Scanner
        </h1>
        <p className="text-sm text-slate-400 mt-1">Analyze a website for security vulnerabilities.</p>
      </div>

      <form onSubmit={handleScan} className="flex gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          className="flex-grow bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? <Zap className="animate-spin w-5 h-5" /> : <Search className="w-5 h-5" />}
          {loading ? 'Scanning...' : 'Scan'}
        </button>
      </form>

      {error && <div className="text-red-400 bg-red-900/50 border border-red-700 rounded-lg p-4">{error}</div>}
      
      {results && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">{results.hostname}</h2>
            <div className="grid grid-cols-3 gap-4 text-sm">
                <div><strong className="text-slate-400">IP Address:</strong> {results.ip_address}</div>
                <div><strong className="text-slate-400">Risk Score:</strong> {results.risk_score}</div>
                <div className={`font-bold ${results.risk_classification === 'Safe' ? 'text-green-400' : 'text-red-400'}`}>
                    <strong className="text-slate-400">Classification:</strong> {results.risk_classification}
                </div>
            </div>
            {results.risk_reasons.length > 0 && (
                <div>
                    <strong className="text-slate-400">Reasons:</strong>
                    <ul className="list-disc list-inside text-red-400">
                        {results.risk_reasons.map((reason, i) => <li key={i}>{reason}</li>)}
                    </ul>
                </div>
            )}
        </div>
      )}
    </div>
  )
}
