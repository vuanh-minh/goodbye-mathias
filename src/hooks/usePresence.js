import { useEffect, useRef, useState, useCallback } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase.js'
import { userColor, getSessionId } from '../lib/userColor.js'

// Hook qui gère :
// - Presence : qui est connecté en ce moment (mise à jour automatique join/leave)
// - Broadcast : positions des curseurs des autres utilisateurs (30 fois/seconde)
//
// Retourne :
// - onlineUsers : liste des utilisateurs connectés (tous, y compris soi)
// - cursors : positions des curseurs des AUTRES (pas le sien)
// - sendCursor(x, y) : à appeler quand le curseur bouge (coords monde)

export function usePresence(username) {
  const [onlineUsers, setOnlineUsers] = useState([])
  const [cursors, setCursors] = useState({}) // { sessionId: { x, y, name, color, lastSeen } }
  const channelRef = useRef(null)
  const sessionIdRef = useRef(getSessionId())
  const lastSentRef = useRef(0)

  useEffect(() => {
    if (!supabaseConfigured || !username) return

    const sessionId = sessionIdRef.current
    const color = userColor(username)

    const channel = supabase.channel('canvas-room', {
      config: {
        presence: { key: sessionId },
        broadcast: { self: false } // ne pas recevoir ses propres broadcasts
      }
    })

    // Synchro de la liste des connectés
    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState()
      // state = { sessionId: [{ name, color, joinedAt }, ...] }
      const users = []
      for (const [sid, metas] of Object.entries(state)) {
        if (metas[0]) users.push({ sessionId: sid, ...metas[0] })
      }
      setOnlineUsers(users)
    })

    // Réception des curseurs des autres
    channel.on('broadcast', { event: 'cursor' }, ({ payload }) => {
      if (!payload || payload.sessionId === sessionId) return
      setCursors(prev => ({
        ...prev,
        [payload.sessionId]: {
          x: payload.x,
          y: payload.y,
          name: payload.name,
          color: payload.color,
          lastSeen: Date.now()
        }
      }))
    })

    // Notification de départ explicite (en plus du timeout présence)
    channel.on('broadcast', { event: 'cursor-leave' }, ({ payload }) => {
      if (!payload) return
      setCursors(prev => {
        const next = { ...prev }
        delete next[payload.sessionId]
        return next
      })
    })

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.track({
          name: username,
          color,
          joinedAt: Date.now()
        })
      }
    })

    channelRef.current = channel

    // Nettoyage des curseurs inactifs (>5s sans nouvelles)
    const cleanupInterval = setInterval(() => {
      setCursors(prev => {
        const now = Date.now()
        const next = {}
        let changed = false
        for (const [sid, c] of Object.entries(prev)) {
          if (now - c.lastSeen < 5000) next[sid] = c
          else changed = true
        }
        return changed ? next : prev
      })
    }, 2000)

    return () => {
      clearInterval(cleanupInterval)
      // Annonce qu'on quitte avant de se déconnecter
      channel.send({
        type: 'broadcast',
        event: 'cursor-leave',
        payload: { sessionId }
      })
      supabase.removeChannel(channel)
    }
  }, [username])

  // Envoi de la position du curseur, throttlé à ~30 envois/seconde
  const sendCursor = useCallback((x, y) => {
    const channel = channelRef.current
    if (!channel) return
    const now = Date.now()
    if (now - lastSentRef.current < 33) return // ~30fps
    lastSentRef.current = now
    channel.send({
      type: 'broadcast',
      event: 'cursor',
      payload: {
        sessionId: sessionIdRef.current,
        x,
        y,
        name: username,
        color: userColor(username)
      }
    })
  }, [username])

  return { onlineUsers, cursors, sendCursor, mySessionId: sessionIdRef.current }
}
