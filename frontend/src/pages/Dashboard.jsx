import React, { useState, useEffect } from 'react'
import { Activity, Shield, AlertTriangle, Target, HardDrive, Globe, Wifi } from 'lucide-react'
import StatCard from '../components/StatCard'
import LiveDashboard from '../components/LiveDashboard'
import FlowVisualizer from '../components/FlowVisualizer'
import apiClient from '../api/client'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [health, setHealth] = useState({ uptime_seconds: 0 })

  useEffect(() => {
    apiClient.getStats().then(setStats).catch(console.error)
    const interval = setInterval(() => {
      apiClient.getStats().then(setStats).catch(console.error)
      setHealth(h => ({ uptime_seconds: h.uptime_seconds + 2 }))
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  // Safe destructuring with defaults
  const totalFlows = stats?.total_flows || 0
  const threats = stats?.threats_detected || 0
  const anomalyRate = stats?.anomaly_rate || 0
  const accuracy = ((stats?.model_accuracy || 0.9969) * 100).toFixed(2)
  const sysScans = stats?.system_scans || 0
  const webScans = stats?.website_scans || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Real-time network threat monitoring — LIVE CAPTURE MODE</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs text-red-400 font-medium">LIVE CAPTURE</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
            <Wifi className="w-3 h-3 text-green-400" />
            <span className="text-xs text-green-400 font-medium">
              {health !== null ? `${Math.floor(health.uptime_seconds)}s uptime` : 'Connecting...'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="System Scans Executed"
          value={sysScans.toLocaleString()}
          icon={HardDrive}
          color="cyan"
          subtitle="Local system audits"
        />
        <StatCard
          title="Website Scans Performed"
          value={webScans.toLocaleString()}
          icon={Globe}
          color="blue"
          subtitle="External domains analyzed"
        />
        <StatCard
          title="Threats Detected"
          value={threats.toLocaleString()}
          icon={Shield}
          color="red"
          subtitle="Malicious activities identified"
        />
        <StatCard
          title="Anomaly Rate"
          value={`${anomalyRate}%`}
          icon={AlertTriangle}
          color="yellow"
          subtitle="Of total network traffic"
        />
        <StatCard
          title="Model Accuracy"
          value={`${accuracy}%`}
          icon={Target}
          color="green"
          subtitle="Random Forest classifier"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LiveDashboard />
        <FlowVisualizer />
      </div>
    </div>
  )
}