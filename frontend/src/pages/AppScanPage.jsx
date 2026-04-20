import { useState } from 'react'
import { Package, ShieldAlert, MonitorPlay, Activity } from 'lucide-react'
import apiClient from '../api/client'

export default function AppScanPage() {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)

  const runScan = async () => {
    setLoading(true)
    setError(null)
    setResults(null)
    
    try {
        const data = await apiClient.postAppScan()
        setResults(data)
    } catch(err) {
        setError('Failed to execute local application scan.')
    } finally {
        setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <Package className="w-7 h-7 text-indigo-500" />
              Installed Applications Scan
            </h1>
            <p className="text-sm text-slate-400 mt-1">Audit installed programs for potential risks and suspicious software.</p>
          </div>
          <button 
              onClick={runScan}
              disabled={loading}
              className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-6 rounded-lg disabled:opacity-50 flex items-center gap-2"
          >
              {loading ? <Activity className="animate-spin w-5 h-5"/> : <MonitorPlay className="w-5 h-5" />}
              {loading ? 'Scanning Apps...' : 'Execute App Scan'}
          </button>
      </div>

      {error && <div className="text-red-400 bg-red-900/50 border border-red-700 rounded-lg p-4">{error}</div>}

      {results && (
          <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                   <h2 className="text-xl font-bold text-white">Application Profile</h2>
                </div>
                <div className="grid grid-cols-3 gap-4 text-slate-300">
                    <div><strong className="text-slate-500">Total Installed:</strong> {results.total_apps_found}</div>
                    <div>
                        <strong className="text-slate-500">Suspicious Apps:</strong> 
                        <span className={`ml-2 font-bold ${results.suspicious_count > 0 ? 'text-red-500' : 'text-green-500'}`}>
                            {results.suspicious_count}
                        </span>
                    </div>
                    <div><strong className="text-slate-500">Scanned At:</strong> {new Date(results.scanned_at).toLocaleTimeString()}</div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-white mb-4">Scan Results</h3>
                  <div className="max-h-[600px] overflow-y-auto pr-2 space-y-2">
                      {results.apps?.length === 0 && <span className="text-slate-500 text-sm">No applications found.</span>}
                      {results.apps?.map((app, i) => (
                          <div key={i} className={`flex justify-between items-center text-sm p-3 rounded-lg border ${
                              app.suspicious 
                                  ? 'bg-red-900/20 border-red-900/50' 
                                  : 'bg-slate-800/50 border-slate-700'
                          }`}>
                              <div className="flex flex-col gap-1">
                                  <span className={`font-bold ${app.suspicious ? 'text-red-400' : 'text-slate-200'}`}>
                                      {app.name} 
                                      {app.suspicious && <ShieldAlert className="inline-block ml-2 w-4 h-4 text-red-500"/>}
                                  </span>
                                  <span className="text-xs font-mono text-slate-500">{app.path}</span>
                              </div>
                              <span className="px-3 py-1 rounded text-xs bg-slate-800 text-slate-400 border border-slate-600/50">
                                  Installed: {app.install_date}
                              </span>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}
    </div>
  )
}
