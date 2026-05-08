import React, { useState, useCallback, useEffect, useRef } from 'react'
import BottomNav from './components/BottomNav.jsx'
import FeedPage from './pages/FeedPage.jsx'
import AddPage from './pages/AddPage.jsx'
import LibraryPage from './pages/LibraryPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'

// ── Toast system ────────────────────────────────────────────────────────
function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast${t.type === 'error' ? ' error' : ''}`}>
          {t.message}
        </div>
      ))}
    </div>
  )
}

// ── App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState('feed')
  const [feedRefreshKey, setFeedRefreshKey] = useState(0)
  const [libraryRefreshKey, setLibraryRefreshKey] = useState(0)
  const [toasts, setToasts] = useState([])
  const toastTimers = useRef({})

  // Register PWA service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/feed-personal/sw.js').catch(() => {})
      })
    }
  }, [])

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts(prev => [...prev.slice(-2), { id, message, type }])
    toastTimers.current[id] = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3200)
  }, [])

  const handleAdded = useCallback(() => {
    setFeedRefreshKey(k => k + 1)
    setLibraryRefreshKey(k => k + 1)
    // Auto-navigate to feed after adding
    setTimeout(() => setActiveTab('feed'), 600)
  }, [])

  const handleDataCleared = useCallback(() => {
    setFeedRefreshKey(k => k + 1)
    setLibraryRefreshKey(k => k + 1)
  }, [])

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab)
  }, [])

  return (
    <div className="app-shell">
      <ToastContainer toasts={toasts} />

      {/* Feed: always mounted, just hidden */}
      <div
        className="page-content feed-page"
        style={{
          display: activeTab === 'feed' ? 'block' : 'none',
          height: '100%',
          paddingBottom: 0,
        }}
      >
        <FeedPage refreshKey={feedRefreshKey} />
      </div>

      {activeTab === 'add' && (
        <AddPage onAdded={handleAdded} onToast={showToast} />
      )}

      {activeTab === 'library' && (
        <LibraryPage
          refreshKey={libraryRefreshKey}
          onToast={showToast}
          onDataCleared={handleDataCleared}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsPage
          onToast={showToast}
          onDataCleared={handleDataCleared}
        />
      )}

      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  )
}
