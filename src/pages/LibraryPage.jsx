import React, { useEffect, useState, useCallback, useRef } from 'react'
import { loadAllItems, removeItem, CATEGORIES } from '../lib/contentService.js'
import MediaCard from '../components/MediaCard.jsx'
import { getBlobUrl } from '../lib/contentService.js'

export default function LibraryPage({ refreshKey, onToast, onNavigateToFeed }) {
  const [items, setItems] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [selectedUrl, setSelectedUrl] = useState(null)
  const urlRef = useRef(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const all = await loadAllItems()
      all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      setItems(all)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load, refreshKey])

  useEffect(() => {
    let result = [...items]
    if (typeFilter !== 'all') result = result.filter(i => i.type === typeFilter)
    if (categoryFilter !== 'all') result = result.filter(i => i.category === categoryFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(i =>
        (i.title || '').toLowerCase().includes(q) ||
        (i.tags || []).some(t => t.toLowerCase().includes(q)) ||
        (i.description || '').toLowerCase().includes(q)
      )
    }
    setFiltered(result)
  }, [items, typeFilter, categoryFilter, search])

  const handleCardClick = useCallback(async (item) => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = null
    }
    const url = await getBlobUrl(item.id)
    urlRef.current = url
    setSelected(item)
    setSelectedUrl(url)
  }, [])

  const closeModal = useCallback(() => {
    if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null }
    setSelected(null)
    setSelectedUrl(null)
  }, [])

  const handleDelete = useCallback(async (id) => {
    try {
      await removeItem(id)
      setItems(prev => prev.filter(i => i.id !== id))
      closeModal()
      onToast?.('Elemento eliminado')
    } catch (err) {
      onToast?.('Error al eliminar', 'error')
    }
  }, [onToast, closeModal])

  const usedCategories = [...new Set(items.map(i => i.category))]

  if (loading) {
    return (
      <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div className="spinner" style={{ width: 28, height: 28 }} />
      </div>
    )
  }

  return (
    <>
      <div className="page-content">
        <div className="page-header">
          <h1>Biblioteca</h1>
          <p>{items.length} elemento{items.length !== 1 ? 's' : ''} guardado{items.length !== 1 ? 's' : ''}</p>
        </div>

        {items.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 40 }}>
            <div className="empty-state__icon">📁</div>
            <h3>Biblioteca vacía</h3>
            <p>Cuando añadas contenido, aparecerá aquí.</p>
          </div>
        ) : (
          <>
            {/* Search */}
            <div style={{ padding: '12px 16px 0' }}>
              <div className="search-bar">
                <span className="search-bar__icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  </svg>
                </span>
                <input
                  type="search"
                  placeholder="Buscar por título o etiqueta…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Type filter */}
            <div style={{ padding: '10px 16px 0' }}>
              <div className="filter-chips">
                {[
                  { id: 'all', label: 'Todo' },
                  { id: 'image', label: '🖼 Imágenes' },
                  { id: 'video', label: '🎬 Vídeos' },
                ].map(f => (
                  <button
                    key={f.id}
                    className={`filter-chip${typeFilter === f.id ? ' active' : ''}`}
                    onClick={() => setTypeFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category filter */}
            {usedCategories.length > 1 && (
              <div style={{ padding: '8px 16px 0' }}>
                <div className="filter-chips">
                  <button
                    className={`filter-chip${categoryFilter === 'all' ? ' active' : ''}`}
                    onClick={() => setCategoryFilter('all')}
                  >Todas</button>
                  {CATEGORIES.filter(c => usedCategories.includes(c.id)).map(cat => (
                    <button
                      key={cat.id}
                      className={`filter-chip${categoryFilter === cat.id ? ' active' : ''}`}
                      onClick={() => setCategoryFilter(cat.id)}
                    >
                      {cat.emoji} {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Grid */}
            <div style={{ marginTop: 12 }}>
              {filtered.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state__icon">🔍</div>
                  <h3>Sin resultados</h3>
                  <p>Prueba con otros filtros o términos de búsqueda.</p>
                </div>
              ) : (
                <div className="media-grid">
                  {filtered.map(item => (
                    <MediaCard key={item.id} item={item} onClick={handleCardClick} />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-sheet__handle" />

            {/* Preview */}
            {selectedUrl && (
              <div style={{
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                background: 'var(--black)',
                marginBottom: 16,
                maxHeight: '40vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {selected.type === 'image' ? (
                  <img
                    src={selectedUrl}
                    alt={selected.title}
                    style={{ maxWidth: '100%', maxHeight: '40vh', objectFit: 'contain', display: 'block' }}
                  />
                ) : (
                  <video
                    src={selectedUrl}
                    controls
                    playsInline
                    style={{ maxWidth: '100%', maxHeight: '40vh' }}
                  />
                )}
              </div>
            )}

            <h3 style={{ marginBottom: 8 }}>{selected.title || 'Sin título'}</h3>

            {selected.description && (
              <p style={{ fontSize: 14, color: 'var(--white-50)', marginBottom: 12 }}>{selected.description}</p>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {selected.tags?.map(tag => (
                <span key={tag} className="tag-chip">#{tag}</span>
              ))}
              {(() => {
                const cat = CATEGORIES.find(c => c.id === selected.category)
                return cat ? <span className="category-badge">{cat.emoji} {cat.label}</span> : null
              })()}
            </div>

            <p style={{ fontSize: 11, color: 'var(--white-30)', marginBottom: 20, '--white-30': 'rgba(255,255,255,0.3)' }}>
              Guardado el {new Date(selected.createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
              {selected.size ? ` · ${(selected.size / 1024 / 1024).toFixed(1)} MB` : ''}
            </p>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>Cerrar</button>
              <button
                className="btn btn-danger"
                style={{ flex: 1 }}
                onClick={() => handleDelete(selected.id)}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
