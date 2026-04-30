import { useRef, useState, useEffect } from 'react'

// Un élément du canvas : peut être un post-it, du texte, une image ou un GIF
export default function CanvasItem({ item, zoom, isSelected, onSelect, onUpdate, onDelete, canDelete }) {
  const ref = useRef(null)
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef({ mx: 0, my: 0, ix: 0, iy: 0 })
  const [editing, setEditing] = useState(false)
  const [draftText, setDraftText] = useState(item.content || '')

  useEffect(() => {
    if (!dragging) return
    const onMove = (e) => {
      // On divise par le zoom pour que le déplacement soit cohérent
      const dx = (e.clientX - dragStart.current.mx) / zoom
      const dy = (e.clientY - dragStart.current.my) / zoom
      const el = ref.current
      if (el) {
        el.style.left = `${dragStart.current.ix + dx}px`
        el.style.top = `${dragStart.current.iy + dy}px`
      }
    }
    const onUp = (e) => {
      const dx = (e.clientX - dragStart.current.mx) / zoom
      const dy = (e.clientY - dragStart.current.my) / zoom
      setDragging(false)
      // Sauvegarde finale dans Supabase (évite les requêtes pendant le drag)
      onUpdate(item.id, {
        x: dragStart.current.ix + dx,
        y: dragStart.current.iy + dy
      })
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [dragging, zoom, item.id, onUpdate])

  const startDrag = (e) => {
    if (editing) return
    // Les photos par défaut ne sont pas déplaçables (elles forment le mur de souvenirs)
    if (item.isDefault) return
    e.stopPropagation()
    onSelect()
    setDragging(true)
    dragStart.current = { mx: e.clientX, my: e.clientY, ix: item.x, iy: item.y }
  }

  const saveText = () => {
    setEditing(false)
    if (draftText !== item.content) {
      onUpdate(item.id, { content: draftText })
    }
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    if (confirm('Supprimer cet élément ?')) onDelete(item.id)
  }

  const wrapperStyle = {
    left: item.x,
    top: item.y,
    transform: `rotate(${item.rotation || 0}deg)`,
    width: item.width || 'auto',
    height: item.height || 'auto'
  }

  // Rendu selon le type d'élément
  let inner
  if (item.type === 'postit') {
    inner = editing ? (
      <textarea
        autoFocus
        value={draftText}
        onChange={e => setDraftText(e.target.value)}
        onBlur={saveText}
        className="postit-textarea"
      />
    ) : (
      <div
        className="postit-content"
        onDoubleClick={() => canDelete && setEditing(true)}
      >
        {item.content || '...'}
      </div>
    )
  } else if (item.type === 'text') {
    inner = editing ? (
      <textarea
        autoFocus
        value={draftText}
        onChange={e => setDraftText(e.target.value)}
        onBlur={saveText}
        className="text-textarea"
      />
    ) : (
      <div
        className="text-content"
        onDoubleClick={() => canDelete && setEditing(true)}
      >
        {item.content || '...'}
      </div>
    )
  } else if (item.type === 'image') {
    inner = (
      <img
        src={item.content}
        alt="Souvenir"
        draggable={false}
        className="image-content"
      />
    )
  } else if (item.type === 'gif') {
    inner = (
      <img
        src={item.content}
        alt="GIF"
        draggable={false}
        className="gif-content"
      />
    )
  }

  return (
    <div
      ref={ref}
      className={`canvas-item type-${item.type} ${isSelected ? 'selected' : ''} ${item.color ? `color-${item.color}` : ''} ${item.isDefault ? 'is-default' : ''}`}
      style={wrapperStyle}
      onMouseDown={startDrag}
    >
      {inner}
      {/* Étiquette auteur en bas (hanko / sceau japonais) */}
      {item.author_name && (
        <div className="author-stamp">{item.author_name}</div>
      )}
      {/* Boutons d'action visibles seulement si sélectionné et auteur */}
      {isSelected && canDelete && !editing && (
        <div className="item-actions">
          {(item.type === 'postit' || item.type === 'text') && (
            <button onClick={(e) => { e.stopPropagation(); setEditing(true) }} title="Éditer">✎</button>
          )}
          <button onClick={handleDelete} title="Supprimer">✕</button>
        </div>
      )}
    </div>
  )
}
