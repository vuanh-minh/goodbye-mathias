import { useMemo } from 'react'

// Carrousel en bas : affiche toutes les images uploadées sur le canvas
export default function PhotoCarousel({ items }) {
  const photos = useMemo(
    () => items.filter(i => i.type === 'image').slice().reverse(),
    [items]
  )

  if (photos.length === 0) return null

  return (
    <div className="carousel">
      <div className="carousel-label">
        <span className="kanji">写真</span>
        <span>Photos ({photos.length})</span>
      </div>
      <div className="carousel-track">
        {photos.map(p => (
          <div className="carousel-item" key={p.id}>
            <img src={p.content} alt={`Photo de ${p.author_name || ''}`} />
            {p.author_name && <span className="carousel-author">{p.author_name}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
