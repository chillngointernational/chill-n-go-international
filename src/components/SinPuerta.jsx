import { C, FONT, GRADIENT, Icon } from '../stitch'
import { useAuth } from '../context/AuthContext'
import { SIN_PUERTA, PUERTA_NO_REVISADA } from '../lib/puerta'

// Hay sesión, pero la cuenta no tiene la puerta CNG+ activa (o no se pudo revisar).
export default function SinPuerta() {
  const { user, puerta, fetchMember, signOut } = useAuth()
  const fallo = puerta === 'error'
  return (
    <div style={S.caja}>
      <Icon name="lock" size={40} style={{ color: C.primary }} />
      <h1 style={S.titulo}>{fallo ? 'Algo falló' : 'Sin acceso a CNG+'}</h1>
      <p style={S.texto}>{fallo ? PUERTA_NO_REVISADA : SIN_PUERTA}</p>
      {fallo && <button type="button" onClick={() => fetchMember(user.id)} style={S.boton}>Intentar de nuevo</button>}
      <button type="button" onClick={signOut} style={fallo ? S.secundario : S.boton}>Cerrar sesión</button>
    </div>
  )
}

const S = {
  caja: { minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 12, padding: 32, boxSizing: 'border-box', background: C.bg, fontFamily: FONT.body },
  titulo: { fontFamily: FONT.headline, color: C.text, fontSize: 22, fontWeight: 800, margin: 0 },
  texto: { color: C.textDim, fontSize: 15, lineHeight: 1.6, maxWidth: 340, margin: '0 0 12px' },
  boton: { background: GRADIENT.primary, color: '#fff', border: 'none', borderRadius: 10, padding: '12px 28px', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' },
  secundario: { background: 'transparent', color: C.textDim, border: 'none', padding: 10, fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' },
}
