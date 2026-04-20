import { useState, useEffect, useCallback } from 'react'
import { Filter, Search } from 'lucide-react'
import FlowFilter from '../components/FlowFilter'
import apiClient from '../api/client'

export default function FiltersPage() {
  const [protocol, setProtocol] = useState('all')
  const [flows, setFlows] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const fetchFilteredFlows = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await apiClient.get('/flows', {
        params: {
          protocol: protocol,
          limit: 100
        }
      })
      if (data) {
        setFlows(data.flows || [])
        setTotal(data.total || 0)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [protocol])

  useEffect(() => {
    fetchFilteredFlows()
  }, [fetchFilteredFlows])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Filter className="w-7 h-7 text-cyan-500" />
          Protocol Explorer
        </h1>
        <p className="text-sm text-slate-400 mt-1">Isolate and analyze specific network protocols</p>
      </div>
      
      <FlowFilter protocol={protocol} setProtocol={setProtocol} />
      
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
          <div className="flex items-center gap-2 text-slate-300">
            <Search className="w-4 h-4" />
            <h2 className="font-semibold">{protocol === 'all' ? 'All' : protocol.toUpperCase()} Flows</h2>
          </div>
          <span className="bg-slate-800 px-3 py-1 rounded-full text-xs font-medium text-slate-400">
            {loading ? 'Searching...' : `${total} Packets Found`}
          </span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/50 text-slate-400 text-xs uppercase tracking-wider">
                <th className="p-4 font-medium">Time (s)</th>
                <th className="p-4 font-medium">Source</th>
                <th className="p-4 font-medium">Destination</th>
                <th className="p-4 font-medium">Protocol</th>
                <th className="p-4 font-medium">Size</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {flows.length === 0 && !loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-500">
                    No flows found for this protocol
                  </td>
                </tr>
              ) : (
                flows.map((flow, i) => (
                  <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 text-sm text-slate-300 font-mono">
                      {Number(flow.timestamp).toFixed(1)}
                    </td>
                    <td className="p-4 text-sm text-slate-300 font-mono">
                      <span className="text-cyan-400">{flow.src_ip}</span>:{flow.src_port || 0}
                    </td>
                    <td className="p-4 text-sm text-slate-300 font-mono">
                      <span className="text-blue-400">{flow.dst_ip}</span>:{flow.dst_port || 0}
                    </td>
                    <td className="p-4 text-sm">
                      <span className="px-2 py-1 rounded text-xs font-medium bg-slate-800/80 text-slate-300 border border-slate-700">
                        {flow.protocol === 6 ? 'TCP' : 
                         flow.protocol === 17 ? 'UDP' : 
                         flow.protocol === 1 ? 'ICMP' : 
                         flow.protocol === 2054 ? 'ARP' : 
                         typeof flow.protocol === 'string' ? flow.protocol : flow.protocol}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-slate-300">
                      {(flow.length_total / 1024).toFixed(1)} KB
                    </td>
                    <td className="p-4 text-sm">
                      {flow.is_threat ? (
                        <span className="flex items-center gap-1.5 text-red-400">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                          Threat
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-green-400">
                          <span className="w-2 h-2 rounded-full bg-green-500" />
                          Safe
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
