import { useEffect, useState, useCallback, useRef } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase.js'

// Hook qui gère la liste des éléments du canvas et la synchro temps réel via Supabase
export function useCanvas() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const channelRef = useRef(null)

  // Chargement initial des items depuis la base
  useEffect(() => {
    if (!supabaseConfigured) {
      setError('Supabase non configuré : vérifie le fichier .env')
      setLoading(false)
      return
    }

    let mounted = true

    async function load() {
      const { data, error } = await supabase
        .from('canvas_items')
        .select('*')
        .order('created_at', { ascending: true })

      if (!mounted) return
      if (error) setError(error.message)
      else setItems(data || [])
      setLoading(false)
    }
    load()

    // Abonnement temps réel : INSERT, UPDATE, DELETE
    const channel = supabase
      .channel('canvas_items_changes')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'canvas_items' },
        (payload) => setItems(prev => {
          if (prev.some(i => i.id === payload.new.id)) return prev
          return [...prev, payload.new]
        })
      )
      .on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'canvas_items' },
        (payload) => setItems(prev => prev.map(i => i.id === payload.new.id ? payload.new : i))
      )
      .on('postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'canvas_items' },
        (payload) => setItems(prev => prev.filter(i => i.id !== payload.old.id))
      )
      .subscribe()

    channelRef.current = channel

    return () => {
      mounted = false
      supabase.removeChannel(channel)
    }
  }, [])

  // Ajout d'un nouvel élément (post-it, image, gif, texte)
  const addItem = useCallback(async (item) => {
    if (!supabaseConfigured) return
    const { data, error } = await supabase
      .from('canvas_items')
      .insert(item)
      .select()
      .single()
    if (error) {
      console.error('Erreur ajout :', error)
      return null
    }
    // Mise à jour optimiste : on l'ajoute localement sans attendre le retour temps réel
    setItems(prev => prev.some(i => i.id === data.id) ? prev : [...prev, data])
    return data
  }, [])

  // Mise à jour d'un élément (déplacement, édition de texte…)
  const updateItem = useCallback(async (id, patch) => {
    if (!supabaseConfigured) return
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...patch } : i))
    const { error } = await supabase
      .from('canvas_items')
      .update(patch)
      .eq('id', id)
    if (error) console.error('Erreur update :', error)
  }, [])

  // Suppression d'un élément
  const deleteItem = useCallback(async (id) => {
    if (!supabaseConfigured) return
    setItems(prev => prev.filter(i => i.id !== id))
    const { error } = await supabase
      .from('canvas_items')
      .delete()
      .eq('id', id)
    if (error) console.error('Erreur delete :', error)
  }, [])

  // Upload d'une image vers Supabase Storage
  const uploadImage = useCallback(async (file, authorName) => {
    if (!supabaseConfigured) return null
    const ext = file.name.split('.').pop()
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { error: upErr } = await supabase.storage
      .from('canvas-images')
      .upload(filename, file, { cacheControl: '3600', upsert: false })
    if (upErr) {
      console.error('Erreur upload :', upErr)
      alert('Upload impossible : ' + upErr.message)
      return null
    }
    const { data: urlData } = supabase.storage
      .from('canvas-images')
      .getPublicUrl(filename)
    return urlData.publicUrl
  }, [])

  return { items, loading, error, addItem, updateItem, deleteItem, uploadImage }
}
