import { useEffect, useState } from 'react'
import { searchGiphy, trendingGiphy } from '../lib/giphy.js'

// Modale de recherche GIPHY
export default function GiphyModal({ open, onClose, onPickGif }) {
  const [query, setQuery] = useState('goodbye')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setLoading(true)
    const fetcher = query.trim() ? searchGiphy(query) : trendingGiphy()
    fetcher.then(data => {
      if (!cancelled) setResults(data)
    }).finally(() => {
      if (!cancelled) setLoading(false)
    })
    return () => { cancelled = true }
  }, [open, query])

  if (!open) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal giphy-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2><span className="kanji">動画</span> Choisis ton GIF</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <input
          type="text"
          className="giphy-search"
          placeholder="Rechercher un GIF…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <div className="giphy-grid">
          {loading && <div className="giphy-loading">Chargement…</div>}
          {!loading && results.length === 0 && (
            <div className="giphy-empty">
              Aucun résultat. Vérifie ta clé GIPHY dans <code>.env</code>.
            </div>
          )}
          {results.map(g => (
            <button
              key={g.id}
              className="giphy-item"
              onClick={() => { onPickGif(g); onClose() }}
            >
              <img src={g.url} alt="GIF" />
            </button>
          ))}
        </div>
        <div className="giphy-footer">Powered by GIPHY</div>
      </div>
    </div>
  )
}
