import React from 'react'
import AddContentForm from '../components/AddContentForm.jsx'

export default function AddPage({ onAdded, onToast }) {
  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Añadir</h1>
        <p>Sube desde tu galería. Solo se guarda en este dispositivo.</p>
      </div>
      <div style={{ padding: '20px 16px 32px' }}>
        <AddContentForm onAdded={onAdded} onToast={onToast} />
      </div>
    </div>
  )
}
