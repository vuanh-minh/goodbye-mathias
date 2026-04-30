// Recherche de GIFs via l'API publique GIPHY
const GIPHY_KEY = import.meta.env.VITE_GIPHY_API_KEY

export async function searchGiphy(query, limit = 18) {
  if (!GIPHY_KEY) {
    console.warn('Clé GIPHY manquante dans .env')
    return []
  }
  const url = `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_KEY}&q=${encodeURIComponent(query)}&limit=${limit}&rating=pg`
  try {
    const res = await fetch(url)
    const json = await res.json()
    return (json.data || []).map(g => ({
      id: g.id,
      url: g.images.fixed_width.url,
      width: parseInt(g.images.fixed_width.width, 10),
      height: parseInt(g.images.fixed_width.height, 10)
    }))
  } catch (err) {
    console.error('Erreur GIPHY :', err)
    return []
  }
}

export async function trendingGiphy(limit = 18) {
  if (!GIPHY_KEY) return []
  const url = `https://api.giphy.com/v1/gifs/trending?api_key=${GIPHY_KEY}&limit=${limit}&rating=pg`
  try {
    const res = await fetch(url)
    const json = await res.json()
    return (json.data || []).map(g => ({
      id: g.id,
      url: g.images.fixed_width.url,
      width: parseInt(g.images.fixed_width.width, 10),
      height: parseInt(g.images.fixed_width.height, 10)
    }))
  } catch (err) {
    console.error('Erreur GIPHY :', err)
    return []
  }
}
