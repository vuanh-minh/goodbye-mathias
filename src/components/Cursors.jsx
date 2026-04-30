// Affiche les curseurs des AUTRES utilisateurs sur le canvas
// Les positions reçues sont en coordonnées monde (avant transformation pan/zoom),
// on les convertit en coordonnées écran ici pour qu'ils gardent une taille constante.

export default function Cursors({ cursors, view }) {
  return (
    <div className="cursors-layer" aria-hidden="true">
      {Object.entries(cursors).map(([sessionId, c]) => {
        // monde -> écran : appliquer le pan + le zoom
        const screenX = c.x * view.zoom + view.x
        const screenY = c.y * view.zoom + view.y
        return (
          <div
            key={sessionId}
            className="remote-cursor"
            style={{
              transform: `translate(${screenX}px, ${screenY}px)`,
              color: c.color
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" className="cursor-arrow">
              <path
                d="M5.65,1 L5.65,18.97 L10.41,14.65 L13.5,21.45 L15.71,20.43 L12.62,13.62 L18.23,12.86 L5.65,1 Z"
                fill="currentColor"
                stroke="white"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <div className="cursor-label" style={{ background: c.color }}>
              {c.name}
            </div>
          </div>
        )
      })}
    </div>
  )
}
