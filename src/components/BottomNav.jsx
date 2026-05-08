import React from 'react'

const TABS = [
  {
    id: 'feed',
    label: 'Feed',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="2" width="8" height="11" rx="2" fill={active ? '#fff' : 'none'} stroke="currentColor" strokeWidth="1.5"/>
        <rect x="12" y="2" width="8" height="6" rx="2" fill={active ? '#fff' : 'none'} stroke="currentColor" strokeWidth="1.5"/>
        <rect x="12" y="11" width="8" height="9" rx="2" fill={active ? '#fff' : 'none'} stroke="currentColor" strokeWidth="1.5"/>
        <rect x="2" y="16" width="8" height="4" rx="2" fill={active ? '#fff' : 'none'} stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    )
  },
  {
    id: 'add',
    label: 'Añadir',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="11" cy="11" r="9" stroke="currentColor" strokeWidth="1.5" fill={active ? '#fff' : 'none'}/>
        <path d="M11 7v8M7 11h8" stroke={active ? '#000' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    )
  },
  {
    id: 'library',
    label: 'Biblioteca',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="2" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" fill={active ? '#fff' : 'none'}/>
        <rect x="12" y="2" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" fill={active ? '#fff' : 'none'}/>
        <rect x="2" y="12" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" fill={active ? '#fff' : 'none'}/>
        <rect x="12" y="12" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" fill={active ? '#fff' : 'none'}/>
      </svg>
    )
  },
  {
    id: 'settings',
    label: 'Ajustes',
    icon: (active) => (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="11" cy="11" r="3" stroke="currentColor" strokeWidth="1.5" fill={active ? '#fff' : 'none'}/>
        <path d="M11 2v2M11 18v2M2 11h2M18 11h2M4.22 4.22l1.42 1.42M16.36 16.36l1.42 1.42M4.22 17.78l1.42-1.42M16.36 5.64l1.42-1.42"
          stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    )
  }
]

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav className="bottom-nav" role="navigation" aria-label="Navegación principal">
      <div className="bottom-nav__inner">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
            aria-label={tab.label}
            aria-current={activeTab === tab.id ? 'page' : undefined}
          >
            <span className="nav-tab__icon">{tab.icon(activeTab === tab.id)}</span>
            <span className="nav-tab__label">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
