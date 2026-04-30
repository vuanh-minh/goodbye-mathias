import { useEffect, useState } from 'react'
import Canvas from './components/Canvas.jsx'
import Toolbar from './components/Toolbar.jsx'
import GiphyModal from './components/GiphyModal.jsx'
import NameGate from './components/NameGate.jsx'
import PhotoCarousel from './components/PhotoCarousel.jsx'
import { useCanvas } from './hooks/useCanvas.js'
import { usePresence } from './hooks/usePresence.js'
import { supabaseConfigured } from './lib/supabase.js'
import { DEFAULT_PHOTOS } from './lib/defaultPhotos.js'

const STORAGE_KEY = 'goodbye-mathias-username'

export default function App() {
  const [username, setUsername] = useState(() => localStorage.getItem(STORAGE_KEY) || '')
  const [giphyOpen, setGiphyOpen] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null) // null | 'uploading' | 'success' | 'error'
  const { items, loading, error, addItem, updateItem, deleteItem, uploadImage } = useCanvas()
  const { onlineUsers, cursors, sendCursor, mySessionId } = usePresence(username)

  // Photos par défaut + items synchronisés depuis Supabase
  // Les photos par défaut viennent en premier (en arrière-plan visuel) puis les contributions
  const allItems = [...DEFAULT_PHOTOS, ...items]

  // On garde le pseudo en localStorage pour ne pas le redemander à chaque visite
  useEffect(() => {
    if (username) localStorage.setItem(STORAGE_KEY, username)
  }, [username])

  // Génère une position aléatoire mais centrée pour les nouveaux éléments
  const randomPosition = (range = 400) => ({
    x: 400 + (Math.random() - 0.5) * range,
    y: 300 + (Math.random() - 0.5) * range,
    rotation: (Math.random() - 0.5) * 8 // léger inclinaison naturelle
  })

  const handleAddPostit = (color) => {
    const pos = randomPosition()
    addItem({
      type: 'postit',
      content: 'Double-clique pour écrire',
      color,
      x: pos.x,
      y: pos.y,
      width: 220,
      height: 220,
      rotation: pos.rotation,
      author_name: username
    })
  }

  const handleAddText = () => {
    const pos = randomPosition()
    addItem({
      type: 'text',
      content: 'Ton message ici',
      x: pos.x,
      y: pos.y,
      width: 280,
      height: null,
      rotation: pos.rotation * 0.3,
      author_name: username
    })
  }

  const handleUploadImage = async (file) => {
    setUploadStatus('uploading')
    const url = await uploadImage(file, username)
    if (!url) {
      setUploadStatus('error')
      setTimeout(() => setUploadStatus(null), 2500)
      return
    }
    const pos = randomPosition(500)
    addItem({
      type: 'image',
      content: url,
      x: pos.x,
      y: pos.y,
      width: 260,
      height: null,
      rotation: pos.rotation,
      author_name: username
    })
    setUploadStatus('success')
    setTimeout(() => setUploadStatus(null), 1800)
  }

  // Coller depuis le presse-papier (Cmd+V / Ctrl+V) : upload automatique de l'image
  useEffect(() => {
    if (!username) return
    const onPaste = (e) => {
      // On ignore les paste dans les champs texte (post-it, recherche GIPHY, pseudo)
      const t = e.target
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return

      const items = e.clipboardData?.items
      if (!items || items.length === 0) return

      // On cherche le premier item de type image dans le presse-papier
      for (const it of items) {
        if (it.type && it.type.startsWith('image/')) {
          const file = it.getAsFile()
          if (file) {
            e.preventDefault()
            handleUploadImage(file)
          }
          return
        }
      }
    }
    document.addEventListener('paste', onPaste)
    return () => document.removeEventListener('paste', onPaste)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username])

  const handlePickGif = (gif) => {
    const pos = randomPosition()
    addItem({
      type: 'gif',
      content: gif.url,
      x: pos.x,
      y: pos.y,
      width: gif.width,
      height: gif.height,
      rotation: pos.rotation * 0.5,
      author_name: username
    })
  }

  // Si Supabase n'est pas configuré, on affiche un message d'aide
  if (!supabaseConfigured) {
    return (
      <div className="config-warning">
        <h1>Configuration manquante</h1>
        <p>Crée un fichier <code>.env</code> à la racine du projet en t'inspirant de <code>.env.example</code>.</p>
        <p>Tu as besoin de :</p>
        <ul>
          <li><code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code> (Settings &gt; API dans Supabase)</li>
          <li><code>VITE_GIPHY_API_KEY</code> (clé gratuite sur developers.giphy.com)</li>
        </ul>
        <p>Voir <code>README.md</code> pour le détail.</p>
      </div>
    )
  }

  if (!username) {
    return <NameGate onSubmit={setUsername} />
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <span className="header-kanji">送別</span>
          <div>
            <h1>Goodbye Mathias</h1>
            <p>Un canvas collaboratif pour dire au revoir</p>
          </div>
        </div>
        <div className="header-right">
          {/* Pastilles des utilisateurs connectés (style Figma) */}
          <div className="online-pills" title={`${onlineUsers.length} en ligne`}>
            {onlineUsers.slice(0, 6).map(u => (
              <div
                key={u.sessionId}
                className={`online-pill ${u.sessionId === mySessionId ? 'is-me' : ''}`}
                style={{ background: u.color }}
                title={u.name + (u.sessionId === mySessionId ? ' (toi)' : '')}
              >
                {u.name.slice(0, 1).toUpperCase()}
              </div>
            ))}
            {onlineUsers.length > 6 && (
              <div className="online-pill more">+{onlineUsers.length - 6}</div>
            )}
          </div>
          {loading && <span className="status">Chargement…</span>}
          {error && <span className="status error">{error}</span>}
          {!loading && !error && (
            <span className="status ok">● {items.length} contribution{items.length > 1 ? 's' : ''}</span>
          )}
        </div>
      </header>

      <main className="canvas-wrap">
        <Canvas
          items={allItems}
          onUpdate={updateItem}
          onDelete={deleteItem}
          currentUser={username}
          cursors={cursors}
          onCursorMove={sendCursor}
        />
      </main>

      <Toolbar
        onAddPostit={handleAddPostit}
        onAddText={handleAddText}
        onUploadImage={handleUploadImage}
        onOpenGiphy={() => setGiphyOpen(true)}
        currentUser={username}
      />

      <PhotoCarousel items={allItems} />

      <GiphyModal
        open={giphyOpen}
        onClose={() => setGiphyOpen(false)}
        onPickGif={handlePickGif}
      />

      {/* Toast d'upload (paste ou fichier) */}
      {uploadStatus && (
        <div className={`upload-toast toast-${uploadStatus}`}>
          {uploadStatus === 'uploading' && <><span className="kanji">送</span> Envoi de l'image…</>}
          {uploadStatus === 'success' && <><span className="kanji">完</span> Image ajoutée</>}
          {uploadStatus === 'error' && <><span className="kanji">×</span> Erreur d'upload</>}
        </div>
      )}
    </div>
  )
}
