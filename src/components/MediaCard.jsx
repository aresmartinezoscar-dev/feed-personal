import React, { useState, useEffect, useRef } from 'react'
import { getBlobUrl } from '../lib/contentService.js'

export default function MediaCard({ item, onClick }) {
  const [url, setUrl] = useState(null)
  const objectUrlRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    getBlobUrl(item.id).then(blobUrl => {
      if (!cancelled && blobUrl) {
        setUrl(blobUrl)
        objectUrlRef.current = blobUrl
      }
    })
    return () => {
      cancelled = true
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
        objectUrlRef.current = null
      }
    }
  }, [item.id])

  return (
    <button
      className="media-card"
      onClick={() => onClick?.(item)}
      aria-label={item.title || 'Elemento multimedia'}
      style={{
        position: 'relative',
        aspectRatio: '1',
        background: 'var(--black-card)',
        border: 'none',
        cursor: 'pointer',
        overflow: 'hidden',
        padding: 0,
        display: 'block',
        width: '100%',
      }}
    >
      {url ? (
        item.type === 'image' ? (
          <img
            src={url}
            alt={item.title || ''}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            loading="lazy"
          />
        ) : (
          <video
            src={url}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            preload="metadata"
            muted
            playsInline
          />
        )
      ) : (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner" style={{ width: 16, height: 16 }} />
        </div>
      )}

      {/* Overlay badges */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.6) 100%)',
        pointerEvents: 'none',
      }} />

      {item.type === 'video' && (
        <div style={{
          position: 'absolute', top: 6, right: 6,
          background: 'rgba(0,0,0,0.7)',
          borderRadius: 'var(--radius-full)',
          padding: '2px 6px',
          display: 'flex', alignItems: 'center', gap: 3,
        }}>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="white">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>
      )}

      {item.favorite && (
        <div style={{
          position: 'absolute', top: 6, left: 6,
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#f5c842" stroke="none">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </div>
      )}
    </button>
  )
}
