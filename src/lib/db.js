import { openDB } from 'idb'

const DB_NAME = 'feed-personal-db'
const DB_VERSION = 1
const STORE_ITEMS = 'items'
const STORE_BLOBS = 'blobs'

let dbPromise = null

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_ITEMS)) {
          const itemStore = db.createObjectStore(STORE_ITEMS, {
            keyPath: 'id',
            autoIncrement: false,
          })
          itemStore.createIndex('by-category', 'category')
          itemStore.createIndex('by-type', 'type')
          itemStore.createIndex('by-favorite', 'favorite')
          itemStore.createIndex('by-createdAt', 'createdAt')
        }
        if (!db.objectStoreNames.contains(STORE_BLOBS)) {
          db.createObjectStore(STORE_BLOBS, { keyPath: 'id' })
        }
      },
    })
  }
  return dbPromise
}

export async function saveItem(item, blob) {
  const db = await getDB()
  const tx = db.transaction([STORE_ITEMS, STORE_BLOBS], 'readwrite')
  await tx.objectStore(STORE_ITEMS).put(item)
  await tx.objectStore(STORE_BLOBS).put({ id: item.id, blob })
  await tx.done
}

export async function getAllItems() {
  const db = await getDB()
  return db.getAll(STORE_ITEMS)
}

export async function getBlob(id) {
  const db = await getDB()
  const record = await db.get(STORE_BLOBS, id)
  return record ? record.blob : null
}

export async function deleteItem(id) {
  const db = await getDB()
  const tx = db.transaction([STORE_ITEMS, STORE_BLOBS], 'readwrite')
  await tx.objectStore(STORE_ITEMS).delete(id)
  await tx.objectStore(STORE_BLOBS).delete(id)
  await tx.done
}

export async function updateItem(item) {
  const db = await getDB()
  await db.put(STORE_ITEMS, item)
}

export async function clearAllItems() {
  const db = await getDB()
  const tx = db.transaction([STORE_ITEMS, STORE_BLOBS], 'readwrite')
  await tx.objectStore(STORE_ITEMS).clear()
  await tx.objectStore(STORE_BLOBS).clear()
  await tx.done
}

export async function getStorageEstimate() {
  if (navigator.storage && navigator.storage.estimate) {
    return navigator.storage.estimate()
  }
  return { usage: 0, quota: 0 }
}

export async function exportMetadata() {
  const items = await getAllItems()
  return items.map(({ id, title, description, tags, category, type, favorite, createdAt, size, filename }) => ({
    id, title, description, tags, category, type, favorite, createdAt, size, filename
  }))
}
