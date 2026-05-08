import React, { useState, useRef, useCallback } from 'react'
import { addContent, CATEGORIES, formatFileSize } from '../lib/contentService.js'

const MAX_FILE_SIZE_MB = 500
const MAX_FILES = 20

export default function AddContentForm({ onAdded, onToast }) {
  const [files, setFiles] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [category, setCategory] = useState('sin-categoria')
  const [saving, setSaving] = useState(false)
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)
  const thumbsRef = useRef({})

  const processFiles = useCallback((rawFiles) => {
    const valid = []
    for (const f of rawFiles) {
      if (!f.type.startsWith('image/') && !f.type.startsWith('video/')) continue
      if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        onToast?.(`"${f.name}" supera ${MAX_FILE_SIZE_MB}MB`, 'error')
        continue
      }
      valid.push(f)
    }
    if (valid.length + files.length > MAX_FILES) {
      onToast?.(`Máximo ${MAX_FILES} archivos a la vez`, 'error')
      return
    }

    const withPreviews = valid.map(f => {
      const preview = f.type.startsWith('image/') ? URL.createObjectURL(f) : null
      return { file: f, preview, id: `${Date.now()}-${Math.random()}` }
    })
    setFiles(prev => [...prev, ...withPreviews])
  }, [files, onToast])

  const handleFileChange = useCallback((e) => {
    if (e.target.files?.length) {
      processFiles(Array.from(e.target.files))
      e.target.value = ''
    }
  }, [processFiles])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files?.length) {
      processFiles(Array.from(e.dataTransfer.files))
    }
  }, [processFiles])

  const removeFile = useCallback((id) => {
    setFiles(prev => {
      const entry = prev.find(f => f.id === id)
      if (entry?.preview) URL.revokeObjectURL(entry.preview)
      return prev.filter(f => f.id !== id)
    })
  }, [])

  const handleSave = useCallback(async () => {
    if (files.length === 0) {
      onToast?.('Selecciona al menos un archivo', 'error')
      return
    }
    setSaving(true)
    let saved = 0
    let failed = 0
    for (const entry of files) {
      try {
        await addContent({ file: entry.file, title: files.length === 1 ? title : '', description: files.length === 1 ? description : '', tags: tagsInput, category })
        if (entry.preview) URL.revokeObjectURL(entry.preview)
        saved++
      } catch (err) {
        console.error(err)
        failed++
      }
    }
    setSaving(false)
    setFiles([])
    setTitle('')
    setDescription('')
    setTagsInput('')
    setCategory('sin-categoria')
    if (failed === 0) {
      onToast?.(`${saved} elemento${saved > 1 ? 's' : ''} guardado${saved > 1 ? 's' : ''} ✓`)
    } else {
      onToast?.(`${saved} guardados, ${failed} fallaron`, 'error')
    }
    onAdded?.()
  }, [files, title, description, tagsInput, category, onAdded, onToast])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Drop zone */}
      <div
        className={`upload-zone${dragging ? ' dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <div className="upload-zone__icon">{dragging ? '📥' : '📂'}</div>
        <div className="upload-zone__text">Toca para seleccionar archivos</div>
        <div className="upload-zone__sub">Imágenes y vídeos · Múltiples archivos</div>
      </div>

      {/* File queue */}
      {files.length > 0 && (
        <div className="file-queue">
          {files.map(entry => (
            <div key={entry.id} className="file-queue-item">
              <div className="file-queue-item__thumb">
                {entry.preview
                  ? <img src={entry.preview} alt="" />
                  : <span>🎬</span>
                }
              </div>
              <div className="file-queue-item__info">
                <div className="file-queue-item__name">{entry.file.name}</div>
                <div className="file-queue-item__size">{formatFileSize(entry.file.size)}</div>
              </div>
              <button
                onClick={() => removeFile(entry.id)}
                style={{
                  background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)',
                  cursor: 'pointer', fontSize: 18, padding: '4px 6px', lineHeight: 1,
                }}
                aria-label="Quitar archivo"
              >×</button>
            </div>
          ))}
        </div>
      )}

      {/* Metadata (only shown if 1 file) */}
      {files.length === 1 && (
        <>
          <div className="form-group">
            <label className="form-label">Título</label>
            <input
              className="form-input"
              type="text"
              placeholder="Nombre del archivo por defecto"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={100}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Descripción</label>
            <textarea
              className="form-textarea"
              placeholder="Notas o descripción…"
              value={description}
              onChange={e => setDescription(e.target.value)}
              maxLength={500}
            />
          </div>
        </>
      )}

      {files.length > 0 && (
        <>
          <div className="form-group">
            <label className="form-label">Etiquetas</label>
            <input
              className="form-input"
              type="text"
              placeholder="yoga, montaña, ideas  (separadas por coma)"
              value={tagsInput}
              onChange={e => setTagsInput(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Categoría</label>
            <select
              className="form-select"
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.emoji} {cat.label}</option>
              ))}
            </select>
          </div>

          <button
            className="btn btn-primary btn-full"
            onClick={handleSave}
            disabled={saving}
            style={{ marginTop: 4, fontSize: 16, padding: '16px 24px' }}
          >
            {saving ? (
              <><div className="spinner" style={{ width: 18, height: 18, borderTopColor: '#000' }} /> Guardando…</>
            ) : (
              `Guardar ${files.length > 1 ? `${files.length} archivos` : 'archivo'}`
            )}
          </button>
        </>
      )}
    </div>
  )
}
