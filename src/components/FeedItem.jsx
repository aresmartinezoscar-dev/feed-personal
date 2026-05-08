import React, { useRef, useEffect, useState, useCallback } from 'react'
import { getBlobUrl, toggleFavorite, removeItem } from '../lib/contentService.js'
import { CATEGORIES } from '../lib/contentService.js'

export default function FeedItem({ item, isVisible, onFavoriteToggle, onDelete }) {
  const [url, setUrl] = useState(null)
  const [showInfo, setShowInfo] = useState(false)
  const [isFav, setIsFav] = useState(item.favorite)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const videoRef = useRef(null)
  const controlsTimeout = useRef(null)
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

  // Auto-play/pause based on visibility
  useEffect(() => {
    const video = videoRef.current
    if (!video || item.type !== 'video') return
    if (isVisible) {
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
    } else {
      video.pause()
      video.currentTime = 0
      setIsPlaying(false)
    }
  }, [isVisible, item.type, url])

  const revealControls = useCallback(() => {
    setShowControls(true)
    clearTimeout(controlsTimeout.current)
    controlsTimeout.current = setTimeout(() => setShowControls(false), 3000)
  }, [])

  const handleTap = useCallback(() => {
    revealControls()
    if (item.type === 'video' && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
        setIsPlaying(false)
      } else {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {})
      }
    }
  }, [item.type, isPlaying, revealControls])

  const handleFavorite = useCallback(async (e) => {
    e.stopPropagation()
    const updated = await toggleFavorite({ ...item, favorite: isFav })
    setIsFav(updated.favorite)
    onFavoriteToggle?.(updated)
  }, [item, isFav, onFavoriteToggle])

  const handleDelete = useCallback(async (e) => {
    e.stopPropagation()
    if (!confirmDelete) {
      setConfirmDelete(true)
      setTimeout(() => setConfirmDelete(false), 3000)
      return
    }
    await removeItem(item.id)
    onDelete?.(item.id)
  }, [item.id, confirmDelete, onDelete])

  const category = CATEGORIES.find(c => c.id === item.category)

  return (
    <div className="feed-item" onClick={handleTap} style={{ position: 'relative', width: '100%', height: '100%', background: '#000', userSelect: 'none' }}>
      {!url && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner" />
        </div>
      )}

      {url && item.type === 'image' && (
        <img
          src={url}
          alt={item.title || ''}
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
          }}
          loading="lazy"
        />
      )}

      {url && item.type === 'video' && (
        <>
          <video
            ref={videoRef}
            src={url}
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: 'contain',
              pointerEvents: 'none',
            }}
            loop
            muted={false}
            playsInline
            preload="auto"
          />
          {!isPlaying && isVisible && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              pointerEvents: 'none',
            }}>
              <div style={{
                width: 64, height: 64,
                background: 'rgba(0,0,0,0.6)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(4px)',
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
            </div>
          )}
        </>
      )}

      {/* Gradient overlay bottom */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: '45%',
        background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 40%, transparent 100%)',
        pointerEvents: 'none',
        transition: 'opacity 250ms',
        opacity: showControls || showInfo ? 1 : 0.6,
      }} />

      {/* Bottom info */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: '20px 16px calc(16px + env(safe-area-inset-bottom, 0px))',
        transition: 'opacity 250ms, transform 250ms',
        opacity: showControls || showInfo ? 1 : 0.7,
        transform: showControls || showInfo ? 'translateY(0)' : 'translateY(4px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
          {/* Left: title + meta */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {category && (
              <div className="category-badge" style={{ marginBottom: 6, display: 'inline-flex' }}>
                <span>{category.emoji}</span>
                <span>{category.label}</span>
              </div>
            )}
            <h3 style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '18px',
              color: '#fff',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginBottom: 2,
            }}>
              {item.title || 'Sin título'}
            </h3>
            {showInfo && item.description && (
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4, lineHeight: 1.4 }}>
                {item.description}
              </p>
            )}
            {showInfo && item.tags?.length > 0 && (
              <div className="tags-display" style={{ marginTop: 8 }}>
                {item.tags.map(tag => (
                  <span key={tag} className="tag-chip" style={{ fontSize: 11 }}>#{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Right: action buttons */}
          <div style={{
            display: 'flex', flexDirection: 'column',
            gap: 12, alignItems: 'center',
            opacity: showControls ? 1 : 0.5,
            transition: 'opacity 250ms',
          }}>
            {/* Favorite */}
            <button
              onClick={handleFavorite}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              }}
              aria-label={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill={isFav ? '#f5c842' : 'none'} stroke={isFav ? '#f5c842' : '#fff'} strokeWidth="1.8">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              <span style={{ fontSize: 10, color: isFav ? '#f5c842' : 'rgba(255,255,255,0.6)', fontWeight: 500 }}>
                {isFav ? 'Favorito' : 'Me gusta'}
              </span>
            </button>

            {/* Info */}
            <button
              onClick={(e) => { e.stopPropagation(); setShowInfo(v => !v); revealControls() }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              }}
              aria-label="Ver información"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={showInfo ? '#fff' : 'rgba(255,255,255,0.7)'} strokeWidth="1.8">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 16v-4M12 8h.01" strokeLinecap="round"/>
              </svg>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>Info</span>
            </button>

            {/* Delete */}
            <button
              onClick={handleDelete}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              }}
              aria-label="Eliminar"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none"
                stroke={confirmDelete ? '#ff3b30' : 'rgba(255,255,255,0.5)'} strokeWidth="1.8">
                <polyline points="3,6 5,6 21,6"/>
                <path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4h6v2" strokeLinecap="round"/>
              </svg>
              <span style={{ fontSize: 10, color: confirmDelete ? '#ff3b30' : 'rgba(255,255,255,0.4)', fontWeight: 500 }}>
                {confirmDelete ? '¿Seguro?' : 'Borrar'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Type badge top-left */}
      {item.type === 'video' && (
        <div style={{
          position: 'absolute', top: 14, left: 14,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          borderRadius: 'var(--radius-full)',
          padding: '4px 10px',
          display: 'flex', alignItems: 'center', gap: 5,
          fontSize: 11, color: 'rgba(255,255,255,0.8)', fontWeight: 500,
          opacity: showControls ? 1 : 0.4,
          transition: 'opacity 250ms',
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
            <path d="M8 5v14l11-7z"/>
          </svg>
          Vídeo
        </div>
      )}
    </div>
  )
}
