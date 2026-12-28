import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { C, FONT } from '../stitch'
import SinPuerta from './SinPuerta'

export default function ProtectedRoute({ children }) {
  const { user, puerta, loading } = useAuth()

  if (loading || (user && !puerta)) {
    return (
      <div style={{
        minHeight: '100vh',
        background: C.surface,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: C.onSurfaceVariant,
        fontFamily: FONT.body,
        fontSize: 14,
      }}>
        Cargando...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Con sesión pero sin la puerta CNG+ activa: no pasa.
  if (puerta !== 'si') return <SinPuerta />

  // Paso 1 (quitar Stripe): ya no hay estados intermedios de pago/KYC.
  // Las rutas de interacción (feed, mensajería, perfil, red) requieren sesión;
  // las del marketplace son públicas (ver AppShell).
  return children
}
