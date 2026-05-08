import React, { useEffect, useState, useRef, useCallback } from 'react'
import { loadAllItems, buildInfiniteFeed } from '../lib/contentService.js'
import FeedItem from '../components/FeedItem.jsx'

const FEED_BATCH = 30

export default function FeedPage({ refreshKey }) {
  const [feedItems, setFeedItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [visibleIndex, setVisibleIndex] = useState(0)
  const scrollRef = useRef(null)
  const observerRef = useRef(null)
  const itemRefs = useRef([])

  const loadFeed = useCallback(async () => {
    setLoading(true)
    try {
      const all = await loadAllItems()
      if (all.length === 0) {
        setFeedItems([])
        setLoading(false)
        return
      }
      const feed = buildInfiniteFeed(all, FEED_BATCH)
      setFeedItems(feed)
      setVisibleIndex(0)
    } catch (err) {
      console.error('Error loading feed:', err)
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadFeed() }, [loadFeed, refreshKey])

  // Intersection Observer to track visible item
  useEffect(() => {
    if (feedItems.length === 0) return
    observerRef.current?.disconnect()
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.index)
            setVisibleIndex(idx)
          }
        })
      },
      { root: scrollRef.current, threshold: 0.6 }
    )
    itemRefs.current.forEach(el => {
      if (el) observerRef.current.observe(el)
    })
    return () => observerRef.current?.disconnect()
  }, [feedItems])

  const handleFavoriteToggle = useCallback((updated) => {
    setFeedItems(prev => prev.map(item =>
      item.id === updated.id ? { ...item, favorite: updated.favorite } : item
    ))
  }, [])

  const handleDelete = useCallback((deletedId) => {
    setFeedItems(prev => prev.filter(item => item.id !== deletedId))
  }, [])

  if (loading) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    )
  }

  if (feedItems.length === 0) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="empty-state">
          <div className="empty-state__icon">🎞</div>
          <h3>Tu feed está vacío</h3>
          <p>Añade imágenes o vídeos desde la pestaña Añadir para empezar tu feed personal.</p>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={scrollRef}
      className="feed-scroll-container"
      style={{ height: '100%' }}
    >
      {feedItems.map((item, idx) => (
        <div
          key={`${item.id}-${idx}`}
          ref={el => itemRefs.current[idx] = el}
          data-index={idx}
          className="feed-item-wrapper"
        >
          <FeedItem
            item={item}
            isVisible={visibleIndex === idx}
            onFavoriteToggle={handleFavoriteToggle}
            onDelete={handleDelete}
          />
        </div>
      ))}
    </div>
  )
}
