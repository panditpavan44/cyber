import { Filter } from 'lucide-react'

export default function FlowFilter({ protocol, setProtocol }) {
  const protocols = [
    { value: 'all', label: 'All Protocols' },
    { value: 'tcp', label: 'TCP' },
    { value: 'udp', label: 'UDP' },
    { value: 'icmp', label: 'ICMP' },
    { value: 'arp', label: 'ARP' }
  ]

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-center gap-4">
      <div className="flex items-center gap-2 text-cyan-400 font-medium">
        <Filter className="w-5 h-5" />
        Protocol Filter
      </div>
      
      <div className="flex gap-2 bg-slate-900 p-1 rounded-lg">
        {protocols.map((p) => (
          <button
            key={p.value}
            onClick={() => setProtocol(p.value)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              protocol === p.value 
                ? 'bg-cyan-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  )
}
