import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import FiltersPage from './pages/FiltersPage'
import WebScanPage from './pages/WebScanPage'
import SysScanPage from './pages/SysScanPage'
import PcapPage from './pages/PcapPage'
import AlertsPage from './pages/AlertsPage'
import ThreatsPage from './pages/ThreatsPage'
import FlowsPage from './pages/FlowsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import Layout from './components/Layout'
import AppScanPage from './pages/AppScanPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="threats" element={<ThreatsPage />} />
        <Route path="flows" element={<FlowsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="filters" element={<FiltersPage />} />
        <Route path="webscan" element={<WebScanPage />} />
        <Route path="sysscan" element={<SysScanPage />} />
        <Route path="pcap" element={<PcapPage />} />
        <Route path="app-scan" element={<AppScanPage />} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App