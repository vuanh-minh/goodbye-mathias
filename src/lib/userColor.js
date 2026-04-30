// Génère une couleur unique et déterministe à partir d'un prénom
// (le même prénom donne toujours la même couleur, sur toutes les machines)
export function userColor(name) {
  if (!name) return 'hsl(0, 0%, 50%)'
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  // Palette vibrante mais pas criarde (saturation 65%, luminosité 52%)
  const hue = Math.abs(hash) % 360
  return `hsl(${hue}, 65%, 52%)`
}

// Identifiant unique de la session courante (sert à filtrer son propre curseur)
export function getSessionId() {
  if (typeof window === 'undefined') return Math.random().toString(36).slice(2)
  let id = sessionStorage.getItem('goodbye-mathias-session-id')
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36)
    sessionStorage.setItem('goodbye-mathias-session-id', id)
  }
  return id
}
