import { useState, useEffect, useRef, useCallback } from 'react'

export default function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false)
  const [recentFlows, setRecentFlows] = useState([])
  const [lastMessage, setLastMessage] = useState(null)
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)

  const connect = useCallback(() => {
    // If we're on localhost, we might need to target the API port directly
    // The frontend is at :5174, but the API/WebSocket is at :8000
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
    // Hardcoded logic to point to port 8000 for local development
    // In production, you'd likely use the same host/port if served by the same server
    const host = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'localhost:8000'
      : window.location.host

    const wsUrl = `${protocol}://${host}/ws`

    console.log(`Connecting to WebSocket at: ${wsUrl}`)

    // Check if connection already exists to prevent duplicate sockets
    // Also check if the existing socket is in a valid state (CONNECTING or OPEN)
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      return
    }

    // If the websocket is in closing or closed state, we should let it reconnect
    // But we need to make sure we don't have multiple timers running
    if (wsRef.current && (wsRef.current.readyState === WebSocket.CLOSING || wsRef.current.readyState === WebSocket.CLOSED)) {
      // It will be handled by onclose event generally, but we can force a close here to be safe before creating new one
      try {
        wsRef.current.close()
      } catch (e) {
        // ignore
      }
    }

    try {
      wsRef.current = new WebSocket(wsUrl)

      wsRef.current.onopen = () => {
        setIsConnected(true)
      }

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          setLastMessage(data)
          if (data.type === 'new_flow' && data.data) {
            setRecentFlows((prev) => [data.data, ...prev].slice(0, 100))
          }
        } catch (e) {
          console.error('WS parse error:', e)
        }
      }

      wsRef.current.onclose = () => {
        setIsConnected(false)
        reconnectTimer.current = setTimeout(connect, 3000)
      }

      wsRef.current.onerror = () => {
        wsRef.current?.close()
      }
    } catch (e) {
      reconnectTimer.current = setTimeout(connect, 3000)
    }
  }, [])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connect])

  return { isConnected, recentFlows, lastMessage }
}