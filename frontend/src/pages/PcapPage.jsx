import { useState } from 'react'
import { FileUp, Search, Activity, AlertTriangle } from 'lucide-react'
import apiClient from '../api/client'

export default function PcapPage() {
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [results, setResults] = useState(null)
    const [error, setError] = useState(null)

    const handleFileChange = (e) => {
        setFile(e.target.files[0])
    }

    const handleUpload = async () => {
        if (!file) return
        
        setLoading(true)
        setError(null)
        setResults(null)
        
        try {
            const formData = new FormData()
            formData.append('file', file)
            const data = await apiClient.uploadPcap(formData)
            setResults(data)
        } catch(err) {
            setError(err.message || 'Failed to analyze PCAP file.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <FileUp className="w-7 h-7 text-cyan-500" />
                        PCAP Upload & Analysis
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">Upload packet capture files (.pcap, .pcapng) for deep packet inspection and ML inference.</p>
                </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-700 rounded-lg hover:border-cyan-500 transition-colors">
                    <input 
                        type="file" 
                        accept=".pcap,.pcapng" 
                        onChange={handleFileChange}
                        className="mb-4 text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-900 file:text-cyan-400 hover:file:bg-cyan-800"
                    />
                    <button 
                        onClick={handleUpload}
                        disabled={loading || !file}
                        className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-8 rounded-lg disabled:opacity-50 flex items-center gap-2"
                    >
                        {loading ? <Activity className="animate-spin w-5 h-5"/> : <Search className="w-5 h-5" />}
                        {loading ? 'Analyzing...' : 'Upload and Analyze'}
                    </button>
                </div>
            </div>
            
            {error && <div className="text-red-400 bg-red-900/50 border border-red-700 rounded-lg p-4">{error}</div>}

            {results && (
                <div className="space-y-6 animate-fade-in text-slate-300">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-white">Analysis Summary</h2>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-slate-800 p-4 rounded-lg text-center">
                                <div className="text-sm text-slate-400 mb-1">Total Packets</div>
                                <div className="text-2xl font-mono text-white">{results.total_packets}</div>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-lg text-center">
                                <div className="text-sm text-slate-400 mb-1">Total IPs</div>
                                <div className="text-2xl font-mono text-cyan-400">{results.unique_ips}</div>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-lg text-center">
                                <div className="text-sm text-slate-400 mb-1">Protocols Spotted</div>
                                <div className="text-lg font-mono text-blue-400 truncate" title={results.protocols.join(', ')}>{results.protocols.join(', ')}</div>
                            </div>
                            <div className="bg-red-900/40 border border-red-900/50 p-4 rounded-lg text-center">
                                <div className="text-sm text-slate-400 mb-1">Anomalies Detected</div>
                                <div className="text-2xl font-mono text-red-500">{results.anomalies_detected}</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-hidden">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                           <AlertTriangle className="w-5 h-5 text-yellow-500" /> Top Suspicious Conversations
                        </h3>
                        {results.anomalies_list && results.anomalies_list.length > 0 ? (
                            <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-800 text-slate-400">
                                    <tr>
                                        <th className="p-3 rounded-tl-lg">Source</th>
                                        <th className="p-3">Destination</th>
                                        <th className="p-3">Protocol</th>
                                        <th className="p-3">Length</th>
                                        <th className="p-3 rounded-tr-lg">Risk Score</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/50">
                                    {results.anomalies_list.map((anom, i) => (
                                        <tr key={i} className="hover:bg-slate-800/30">
                                            <td className="p-3 font-mono">{anom.src}</td>
                                            <td className="p-3 font-mono">{anom.dst}</td>
                                            <td className="p-3">{anom.proto}</td>
                                            <td className="p-3 font-mono">{anom.len}</td>
                                            <td className="p-3">
                                                <span className="text-red-400 font-bold">{Math.round(anom.risk * 100)}%</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            </div>
                        ) : (
                            <div className="text-center text-slate-500 py-8">No specific anomalies surfaced in flow sample.</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
