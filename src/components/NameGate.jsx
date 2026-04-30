import { useState } from 'react'

// Écran d'accueil : on demande le pseudo avant d'entrer dans le canvas
export default function NameGate({ onSubmit }) {
  const [name, setName] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (trimmed.length < 2) return
    onSubmit(trimmed.slice(0, 30))
  }

  return (
    <div className="name-gate">
      <div className="name-card">
        <div className="hero-kanji">送別</div>
        <p className="hero-sub">Sōbetsu — Cérémonie d'au revoir</p>
        <h1>Goodbye Mathias</h1>
        <p className="hero-text">
          Notre Head of Design nous quitte. Laisse-lui un souvenir, une photo, un mot, un GIF.
          Tout sera affiché sur le canvas collaboratif.
        </p>
        <form onSubmit={submit}>
          <label htmlFor="username">Ton prénom</label>
          <input
            id="username"
            type="text"
            placeholder="ex : Akira"
            value={name}
            onChange={e => setName(e.target.value)}
            autoFocus
            maxLength={30}
          />
          <button type="submit" disabled={name.trim().length < 2}>
            Entrer 入る
          </button>
        </form>
        <div className="seal" aria-hidden="true">印</div>
      </div>
    </div>
  )
}
