import { useEffect, useRef, useState, useCallback } from 'react'
import CanvasItem from './CanvasItem.jsx'
import Cursors from './Cursors.jsx'

// Canvas infini avec pan (déplacement) et zoom (molette) façon Figma
// + curseurs des autres utilisateurs en temps réel
export default function Canvas({ items, onUpdate, onDelete, currentUser, cursors, onCursorMove }) {
  const containerRef = useRef(null)
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 })
  const [isPanning, setIsPanning] = useState(false)
  const panStart = useRef({ x: 0, y: 0, vx: 0, vy: 0 })
  const [selectedId, setSelectedId] = useState(null)

  // Zoom avec la molette de la souris (centré sur le curseur)
  const handleWheel = useCallback((e) => {
    e.preventDefault()
    const rect = containerRef.current.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    const delta = -e.deltaY * 0.001
    const newZoom = Math.min(2.5, Math.max(0.2, view.zoom * (1 + delta)))
    // Recalcul de la position pour zoomer "vers" le curseur
    const scale = newZoom / view.zoom
    const newX = mx - (mx - view.x) * scale
    const newY = my - (my - view.y) * scale
    setView({ x: newX, y: newY, zoom: newZoom })
  }, [view])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [handleWheel])

  // Démarrer le pan (clic milieu ou clic gauche sur le fond)
  const startPan = (e) => {
    if (e.target !== containerRef.current && !e.target.classList.contains('canvas-bg')) return
    setIsPanning(true)
    setSelectedId(null)
    panStart.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }
  }

  // Combine le pan + le suivi du curseur pour la diffusion temps réel
  const onMouseMove = (e) => {
    // Si on est en train de panoramiquer, on déplace la vue
    if (isPanning) {
      const dx = e.clientX - panStart.current.x
      const dy = e.clientY - panStart.current.y
      setView(v => ({ ...v, x: panStart.current.vx + dx, y: panStart.current.vy + dy }))
    }
    // Diffusion de la position du curseur (en coordonnées monde)
    if (onCursorMove && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const sx = e.clientX - rect.left
      const sy = e.clientY - rect.top
      // écran -> monde : on annule le pan + le zoom
      const wx = (sx - view.x) / view.zoom
      const wy = (sy - view.y) / view.zoom
      onCursorMove(wx, wy)
    }
  }

  const stopPan = () => setIsPanning(false)

  // Recentrer la vue (bouton "rentrer chez soi")
  const resetView = () => setView({ x: 0, y: 0, zoom: 1 })

  return (
    <div
      ref={containerRef}
      className={`canvas-root ${isPanning ? 'panning' : ''}`}
      onMouseDown={startPan}
      onMouseMove={onMouseMove}
      onMouseUp={stopPan}
      onMouseLeave={stopPan}
    >
      <div className="canvas-bg" />
      <div
        className="canvas-world"
        style={{
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
          transformOrigin: '0 0'
        }}
      >
        {/* Décor : grand kanji "別" (séparation/farewell) en filigrane */}
        <div className="canvas-kanji-watermark" aria-hidden="true">別</div>

        {items.map(item => (
          <CanvasItem
            key={item.id}
            item={item}
            zoom={view.zoom}
            isSelected={selectedId === item.id}
            onSelect={() => setSelectedId(item.id)}
            onUpdate={onUpdate}
            onDelete={onDelete}
            canDelete={item.author_name === currentUser}
          />
        ))}
      </div>

      {/* Curseurs des autres utilisateurs (rendus en coordonnées écran pour rester nets) */}
      {cursors && <Cursors cursors={cursors} view={view} />}

      {/* Indicateur de zoom + bouton recentrer */}
      <div className="canvas-hud">
        <button onClick={() => setView(v => ({ ...v, zoom: Math.max(0.2, v.zoom - 0.1) }))} title="Zoom arrière">−</button>
        <span>{Math.round(view.zoom * 100)}%</span>
        <button onClick={() => setView(v => ({ ...v, zoom: Math.min(2.5, v.zoom + 0.1) }))} title="Zoom avant">+</button>
        <button onClick={resetView} title="Recentrer">⌂</button>
      </div>
    </div>
  )
}
