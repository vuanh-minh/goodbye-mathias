import { createClient } from '@supabase/supabase-js'

// Connexion au serveur Supabase via les variables d'environnement (.env)
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(url && key)

export const supabase = supabaseConfigured
  ? createClient(url, key, {
      realtime: { params: { eventsPerSecond: 20 } }
    })
  : null
