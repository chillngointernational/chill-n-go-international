import { Link } from 'react-router-dom'
import { C, FONT, GRADIENT, Icon } from '../stitch'
import { muyPronto } from '../lib/muyPronto'
import { useAuth } from '../context/AuthContext'

// Pantalla «Muy pronto» con su porqué.
function Aviso({ titulo, porque }) {
  const { user } = useAuth()
  return (
    <div style={S.caja}>
      <Icon name="schedule" size={40} style={{ color: C.primary }} />
      <p style={S.etiqueta}>Muy pronto</p>
      <h1 style={S.titulo}>{titulo}</h1>
      <p style={S.texto}>{porque}</p>
      <Link to={user ? '/app/profile' : '/'} style={S.boton}>{user ? 'Ver mi perfil' : 'Volver al inicio'}</Link>
    </div>
  )
}

/** Si la pantalla está en la lista de «Muy pronto», enseña el aviso; si no, la pantalla de verdad. */
export default function MuyPronto({ id, children = null }) {
  const aviso = muyPronto(id)
  return aviso ? <Aviso {...aviso} /> : children
}

const S = {
  caja: { minHeight: '80dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 32, boxSizing: 'border-box', background: C.bg, fontFamily: FONT.body },
  etiqueta: { color: C.primary, fontSize: 13, fontWeight: 700, margin: '16px 0 6px' },
  titulo: { fontFamily: FONT.headline, color: C.text, fontSize: 24, fontWeight: 800, margin: 0 },
  texto: { color: C.textDim, fontSize: 15, lineHeight: 1.6, maxWidth: 340, margin: '10px 0 24px' },
  boton: { background: GRADIENT.primary, color: '#fff', textDecoration: 'none', borderRadius: 10, padding: '12px 28px', fontWeight: 700, fontSize: 14 },
}
