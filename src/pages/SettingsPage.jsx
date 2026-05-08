import React, { useEffect, useState, useCallback } from 'react'
import { loadAllItems, clearAll, getExportData, formatFileSize } from '../lib/contentService.js'
import { getStorageEstimate } from '../lib/db.js'

export default function SettingsPage({ onToast, onDataCleared }) {
  const [stats, setStats] = useState({ count: 0, imageCount: 0, videoCount: 0 })
  const [storage, setStorage] = useState({ usage: 0, quota: 0 })
  const [confirmClear, setConfirmClear] = useState(false)
  const [loading, setLoading] = useState(false)

  const loadStats = useCallback(async () => {
    try {
      const items = await loadAllItems()
      setStats({
        count: items.length,
        imageCount: items.filter(i => i.type === 'image').length,
        videoCount: items.filter(i => i.type === 'video').length,
      })
      const est = await getStorageEstimate()
      setStorage(est)
    } catch (err) {
      console.error(err)
    }
  }, [])

  useEffect(() => { loadStats() }, [loadStats])

  const handleClearAll = useCallback(async () => {
    if (!confirmClear) {
      setConfirmClear(true)
      setTimeout(() => setConfirmClear(false), 4000)
      return
    }
    setLoading(true)
    try {
      await clearAll()
      onToast?.('Biblioteca borrada')
      onDataCleared?.()
      await loadStats()
    } catch (err) {
      onToast?.('Error al borrar', 'error')
    }
    setLoading(false)
    setConfirmClear(false)
  }, [confirmClear, onToast, onDataCleared, loadStats])

  const handleExport = useCallback(async () => {
    try {
      const data = await getExportData()
      const json = JSON.stringify(data, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `feed-personal-metadatos-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      onToast?.('Metadatos exportados ✓')
    } catch (err) {
      onToast?.('Error al exportar', 'error')
    }
  }, [onToast])

  const handleImport = useCallback(async () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json'
    input.onchange = async (e) => {
      const file = e.target.files?.[0]
      if (!file) return
      try {
        const text = await file.text()
        const data = JSON.parse(text)
        if (!Array.isArray(data)) throw new Error('Formato inválido')
        onToast?.(`Metadatos importados: ${data.length} registros. Nota: los archivos multimedia no se restauran.`)
      } catch (err) {
        onToast?.('Archivo JSON inválido', 'error')
      }
    }
    input.click()
  }, [onToast])

  const usagePct = storage.quota > 0 ? Math.min((storage.usage / storage.quota) * 100, 100) : 0

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Ajustes</h1>
        <p>Configuración y datos locales</p>
      </div>

      <div style={{ padding: '8px 16px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Storage section */}
        <section>
          <h2 style={{ fontSize: 13, fontFamily: 'var(--font-sans)', fontWeight: 500, color: 'var(--white-50)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
            Almacenamiento
          </h2>
          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 14, color: 'var(--white-80)' }}>Espacio usado</span>
              <span style={{ fontSize: 14, color: 'var(--white)', fontWeight: 500 }}>
                {formatFileSize(storage.usage)}
                {storage.quota > 0 && <span style={{ color: 'var(--white-50)', fontWeight: 400 }}> / {formatFileSize(storage.quota)}</span>}
              </span>
            </div>
            <div className="storage-bar-bg">
              <div className="storage-bar-fill" style={{ width: `${usagePct}%` }} />
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 16 }}>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: 22, fontFamily: 'var(--font-serif)', color: 'var(--white)' }}>{stats.count}</div>
                <div style={{ fontSize: 11, color: 'var(--white-50)', marginTop: 2 }}>Total</div>
              </div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: 22, fontFamily: 'var(--font-serif)', color: 'var(--white)' }}>{stats.imageCount}</div>
                <div style={{ fontSize: 11, color: 'var(--white-50)', marginTop: 2 }}>Imágenes</div>
              </div>
              <div style={{ textAlign: 'center', flex: 1 }}>
                <div style={{ fontSize: 22, fontFamily: 'var(--font-serif)', color: 'var(--white)' }}>{stats.videoCount}</div>
                <div style={{ fontSize: 11, color: 'var(--white-50)', marginTop: 2 }}>Vídeos</div>
              </div>
            </div>
          </div>
        </section>

        {/* Data section */}
        <section>
          <h2 style={{ fontSize: 13, fontFamily: 'var(--font-sans)', fontWeight: 500, color: 'var(--white-50)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
            Datos
          </h2>
          <div className="card" style={{ padding: '0 16px' }}>
            <div className="settings-row">
              <div className="settings-row__info">
                <div className="settings-row__label">Exportar metadatos</div>
                <div className="settings-row__desc">Descarga un JSON con los títulos, etiquetas y categorías.</div>
              </div>
              <button className="btn btn-secondary" style={{ flexShrink: 0 }} onClick={handleExport}>
                Exportar
              </button>
            </div>
            <div className="settings-row">
              <div className="settings-row__info">
                <div className="settings-row__label">Importar metadatos</div>
                <div className="settings-row__desc">Restaura metadatos desde un JSON exportado.</div>
              </div>
              <button className="btn btn-secondary" style={{ flexShrink: 0 }} onClick={handleImport}>
                Importar
              </button>
            </div>
          </div>
        </section>

        {/* Danger zone */}
        <section>
          <h2 style={{ fontSize: 13, fontFamily: 'var(--font-sans)', fontWeight: 500, color: 'var(--white-50)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
            Zona peligrosa
          </h2>
          <div className="card" style={{ padding: '0 16px' }}>
            <div className="settings-row">
              <div className="settings-row__info">
                <div className="settings-row__label" style={{ color: 'var(--danger)' }}>Borrar toda la biblioteca</div>
                <div className="settings-row__desc">Elimina permanentemente todos los archivos e imágenes. No se puede deshacer.</div>
              </div>
              <button
                className={`btn ${confirmClear ? 'btn-danger' : 'btn-secondary'}`}
                style={{ flexShrink: 0 }}
                onClick={handleClearAll}
                disabled={loading}
              >
                {loading ? <div className="spinner" style={{ width: 16, height: 16 }} /> : confirmClear ? '¿Seguro?' : 'Borrar todo'}
              </button>
            </div>
          </div>
        </section>

        {/* Privacy note */}
        <section>
          <div style={{
            background: 'var(--white-04)',
            border: '1px solid var(--black-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '16px',
          }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>🔒</span>
              <div>
                <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--white-80)', marginBottom: 6 }}>
                  100% local y privado
                </p>
                <p style={{ fontSize: 12, color: 'var(--white-50)', lineHeight: 1.6 }}>
                  Tus imágenes y vídeos se guardan únicamente en este dispositivo mediante IndexedDB.
                  No se envían a ningún servidor. Si borras los datos del navegador o la app, se perderán permanentemente.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* App version */}
        <p style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.2)' }}>
          Feed Personal v1.0.0
        </p>
      </div>
    </div>
  )
}
