import { useRef } from 'react'

const POSTIT_COLORS = ['vermilion', 'sakura', 'matcha', 'kinari', 'ai']

// Barre d'outils flottante : ajout post-it / texte / image / GIF
export default function Toolbar({ onAddPostit, onAddText, onUploadImage, onOpenGiphy, currentUser }) {
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      alert('Format invalide : choisis une image (JPG, PNG, GIF…)')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Image trop lourde (max 5 Mo)')
      return
    }
    onUploadImage(file)
    e.target.value = '' // permet de re-uploader la même image
  }

  return (
    <div className="toolbar">
      <div className="toolbar-title">
        <span className="kanji">道具</span>
        <span className="latin">Outils</span>
      </div>

      <div className="toolbar-group">
        <span className="toolbar-label">Post-it</span>
        <div className="postit-colors">
          {POSTIT_COLORS.map(c => (
            <button
              key={c}
              className={`postit-color-btn color-${c}`}
              onClick={() => onAddPostit(c)}
              title={`Post-it ${c}`}
              aria-label={`Ajouter un post-it ${c}`}
            />
          ))}
        </div>
      </div>

      <button className="tool-btn" onClick={onAddText} title="Texte libre">
        <span className="tool-icon">墨</span>
        <span>Texte</span>
      </button>

      <button className="tool-btn tool-btn-image" onClick={() => fileInputRef.current?.click()} title="Téléverser une image (ou colle avec Cmd+V / Ctrl+V)">
        <span className="tool-icon">写</span>
        <span className="tool-text">
          <span>Image</span>
          <span className="tool-hint">⌘V pour coller</span>
        </span>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <button className="tool-btn" onClick={onOpenGiphy} title="Rechercher un GIF">
        <span className="tool-icon">動</span>
        <span>GIF</span>
      </button>

      <div className="toolbar-user">
        <span className="user-label">Toi :</span>
        <span className="user-name">{currentUser}</span>
      </div>
    </div>
  )
}
