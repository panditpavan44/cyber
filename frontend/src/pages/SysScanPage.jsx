import { useState } from 'react'
import { HardDrive, Server, Activity, ShieldAlert, CheckCircle } from 'lucide-react'
import apiClient from '../api/client'

export default function SysScanPage() {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)

  const runScan = async () => {
    setLoading(true)
    setError(null)
    setResults(null)
    
    try {
        const data = await apiClient.postSystemScan()
        setResults(data)
    } catch(err) {
        setError('Failed to execute local system scan.')
    } finally {
        setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <HardDrive className="w-7 h-7 text-cyan-500" />
              System Scan
            </h1>
            <p className="text-sm text-slate-400 mt-1">Audit the local system for open ports, suspicious processes, and resource anomalies.</p>
          </div>
          <button 
              onClick={runScan}
              disabled={loading}
              className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-6 rounded-lg disabled:opacity-50 flex items-center gap-2"
          >
              {loading ? <Activity className="animate-spin w-5 h-5"/> : <Server className="w-5 h-5" />}
              {loading ? 'Scanning...' : 'Execute Local Scan'}
          </button>
      </div>

      {error && <div className="text-red-400 bg-red-900/50 border border-red-700 rounded-lg p-4">{error}</div>}

      {results && (
          <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                   <h2 className="text-xl font-bold text-white">System Profile</h2>
                   {results.risk_score > 30 ? (
                       <span className="flex items-center text-red-500 gap-1 font-bold">
                           <ShieldAlert className="w-6 h-6"/> HIGH RISK ({results.risk_score})
                       </span>
                   ) : (
                       <span className="flex items-center text-green-500 gap-1 font-bold">
                           <CheckCircle className="w-6 h-6"/> OK ({results.risk_score})
                       </span>
                   )}
                </div>
                <div className="grid grid-cols-3 gap-4 text-slate-300">
                    <div><strong className="text-slate-500">CPU Usage:</strong> {results.cpu_usage}%</div>
                    <div><strong className="text-slate-500">Memory Usage:</strong> {results.memory_usage}%</div>
                    <div><strong className="text-slate-500">Scanned At:</strong> {new Date(results.scanned_at).toLocaleTimeString()}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                 {/* Ports */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">Network Connectivity</h3>
                      <div className="space-y-4">
                          <div>
                              <p className="text-sm text-slate-400 mb-2 font-bold">Open/Listening Ports:</p>
                              {(!results.open_ports || results.open_ports.length === 0) && <span className="text-slate-500 text-sm">No listening ports.</span>}
                              <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
                                  {results.open_ports?.map((p, i) => (
                                      <div key={`port-${i}`} className="flex justify-between items-center text-sm p-2 bg-slate-800/50 rounded-lg border border-slate-700">
                                          <span className="font-mono text-cyan-400">Port {p.local_port}</span>
                                          <span className="px-2 py-1 rounded text-xs bg-blue-900/50 text-blue-400">
                                              {p.protocol}
                                          </span>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      
                          <div>
                              <p className="text-sm text-slate-400 mb-2 font-bold">Active Remote Connections:</p>
                              {results.open_connections.length === 0 && <span className="text-slate-500 text-sm">No remote connections found.</span>}
                              <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
                                  {results.open_connections.map((c, i) => (
                                      <div key={i} className="flex justify-between items-center text-sm p-2 bg-slate-800/50 rounded-lg border border-slate-700">
                                          <span className="font-mono text-cyan-400">{c.local_port}</span>
                                          <span className="text-slate-400">→</span>
                                          <span className="font-mono text-blue-400">{c.remote_address}</span>
                                          <span className={`px-2 py-1 rounded text-xs ${c.status === 'ESTABLISHED' ? 'bg-green-900/50 text-green-400' : 'bg-slate-800 text-slate-400'}`}>
                                              {c.status}
                                          </span>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Processes and Firewall */}
                  <div className="flex flex-col gap-6">
                      {/* Processes */}
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex-1">
                          <h3 className="text-lg font-bold text-white mb-4">Suspicious Processes</h3>
                          <div className="space-y-2">
                              {results.flagged_processes.length === 0 && <span className="text-slate-500 text-sm">No suspicious processes found.</span>}
                              {results.flagged_processes.map((p, i) => (
                                  <div key={i} className="text-sm p-3 bg-red-900/20 border border-red-900/50 rounded-lg flex flex-col gap-1">
                                      <div className="flex justify-between items-center">
                                          <span className="font-bold text-red-400">{p.name} (PID: {p.pid})</span>
                                      </div>
                                      <span className="text-xs text-slate-400">Memory: {(p.memory_percent).toFixed(1)}%</span>
                                  </div>
                              ))}
                          </div>
                      </div>

                      {/* Firewall */}
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                          <h3 className="text-lg font-bold text-white mb-4">Firewall Status</h3>
                          <div className="space-y-2">
                              {(!results.firewall_status || results.firewall_status.length === 0) && <span className="text-slate-500 text-sm">Status unavailable.</span>}
                              {results.firewall_status?.map((f, i) => (
                                  <div key={`fw-`+i} className="flex justify-between items-center text-sm p-2 bg-slate-800/50 rounded-lg border border-slate-700">
                                      {f.error ? (
                                          <span className="text-yellow-500 font-mono text-xs">{f.error}</span>
                                      ) : (
                                          <>
                                              <span className="font-mono text-slate-300">{f.profile} Profile</span>
                                              <span className={`px-2 py-1 rounded text-xs font-bold ${f.enabled ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                                                  {f.enabled ? 'ENABLED' : 'DISABLED'}
                                              </span>
                                          </>
                                      )}
                                  </div>
                              ))}
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  )
}
