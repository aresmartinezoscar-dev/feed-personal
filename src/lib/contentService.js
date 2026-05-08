import { saveItem, getAllItems, getBlob, deleteItem, updateItem, clearAllItems, exportMetadata } from './db.js'

export const CATEGORIES = [
  { id: 'inspiracion', label: 'Inspiración', emoji: '✨' },
  { id: 'aprendizaje', label: 'Aprendizaje', emoji: '📚' },
  { id: 'calma', label: 'Calma', emoji: '🌿' },
  { id: 'deporte', label: 'Deporte', emoji: '⚡' },
  { id: 'proyectos', label: 'Proyectos', emoji: '🛠' },
  { id: 'familia', label: 'Familia', emoji: '🤍' },
  { id: 'espiritualidad', label: 'Espiritualidad', emoji: '🕊' },
  { id: 'humor', label: 'Humor sano', emoji: '😄' },
  { id: 'sin-categoria', label: 'Sin categoría', emoji: '◦' },
]

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export async function addContent({ file, title, description, tags, category }) {
  const id = generateId()
  const type = file.type.startsWith('video/') ? 'video' : 'image'
  const item = {
    id,
    title: title?.trim() || file.name.replace(/\.[^.]+$/, ''),
    description: description?.trim() || '',
    tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    category: category || 'sin-categoria',
    type,
    favorite: false,
    createdAt: new Date().toISOString(),
    size: file.size,
    filename: file.name,
    mimeType: file.type,
  }
  await saveItem(item, file)
  return item
}

export async function loadAllItems() {
  return getAllItems()
}

export async function getBlobUrl(id) {
  const blob = await getBlob(id)
  if (!blob) return null
  return URL.createObjectURL(blob)
}

export async function toggleFavorite(item) {
  const updated = { ...item, favorite: !item.favorite }
  await updateItem(updated)
  return updated
}

export async function removeItem(id) {
  await deleteItem(id)
}

export async function clearAll() {
  await clearAllItems()
}

export async function getExportData() {
  return exportMetadata()
}

// Smart shuffle: never repeat the same item back-to-back, create infinite feed
export function buildInfiniteFeed(items, targetLength = 30) {
  if (items.length === 0) return []
  if (items.length === 1) return Array(targetLength).fill(items[0])

  const result = []
  let lastId = null
  const pool = [...items]

  while (result.length < targetLength) {
    // Fisher-Yates on remaining candidates (excluding last)
    const candidates = pool.filter(i => i.id !== lastId)
    const idx = Math.floor(Math.random() * candidates.length)
    const picked = candidates[idx]
    result.push(picked)
    lastId = picked.id
  }
  return result
}

export function formatFileSize(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let size = bytes
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024
    i++
  }
  return `${size.toFixed(1)} ${units[i]}`
}
