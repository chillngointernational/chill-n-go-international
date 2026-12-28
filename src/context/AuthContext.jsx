import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { revisarPuerta, SIN_PUERTA, PUERTA_NO_REVISADA } from '../lib/puerta'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [member, setMember] = useState(null)
  // ¿ESTA cuenta tiene la puerta CNG+ activa? null = sin revisar | 'si' | 'no' | 'error'
  const [revision, setRevision] = useState({ id: null, acceso: null })
  const puerta = user && revision.id === user.id ? revision.acceso : null
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchMember(session.user.id)
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchMember(session.user.id)
      else {
        setMember(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function fetchMember(userId, attempt = 0) {
    try {
      const [{ data, error }, acceso] = await Promise.all([
        supabase.from('identity_profiles').select('*').eq('user_id', userId).maybeSingle(),
        revisarPuerta(supabase),
      ])

      if (error) throw error
      if (acceso === 'error') throw new Error(PUERTA_NO_REVISADA)
      setRevision({ id: userId, acceso })

      // Éxito: data = perfil del usuario, o null si la fila no existe (sin perfil).
      // "Sin perfil" se trata como no-activo; el muro de activación lo atrapa.
      setMember(data ?? null)
      setLoading(false)
    } catch (e) {
      // Error transitorio (red/servidor): reintenta hasta 2 veces con backoff y
      // NO degrada a null un member ya cargado (no atrapar a un activo por un
      // fallo de red puntual). Se hace AWAIT del reintento para que quien llame
      // `await fetchMember()` (ActivateScreen/SubscriptionScreen/ProfileScreen)
      // no resuelva antes de que el reintento termine. Si persiste, deja el
      // member como estaba.
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)))
        return fetchMember(userId, attempt + 1)
      }
      console.error('Error fetching member (tras reintentos):', e)
      setRevision((antes) => (antes.id === userId ? antes : { id: userId, acceso: 'error' }))
      setLoading(false)
    }
  }

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    const acceso = await revisarPuerta(supabase)
    if (acceso !== 'si') {
      // Solo se cierra aquí: su sesión en la Matrix u otra marca sigue abierta.
      await signOut()
      throw new Error(acceso === 'no' ? SIN_PUERTA : PUERTA_NO_REVISADA)
    }
    return data
  }

  async function signOut() {
    await supabase.auth.signOut({ scope: 'local' })
    setUser(null)
    setMember(null)
  }

  return (
    <AuthContext.Provider value={{ user, member, puerta, loading, signIn, signOut, fetchMember }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}