// PN-0151: puerta CNG+, muro de pago apagado y «Muy pronto» con su porqué. npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { revisarPuerta } from './puerta.js'
import { MURO_DE_PAGO, MUY_PRONTO, muyPronto } from './muyPronto.js'

const fuente = (ruta) => readFileSync(new URL('../' + ruta, import.meta.url), 'utf8')
const cliente = (respuesta) => ({ rpc: async (f) => { assert.equal(f, 'cng_tiene_puerta'); return respuesta } })

test('la puerta: solo un «sí» claro deja pasar', async () => {
  assert.equal(await revisarPuerta(cliente({ data: true, error: null })), 'si')
  assert.equal(await revisarPuerta(cliente({ data: false, error: null })), 'no')
  assert.equal(await revisarPuerta(cliente({ data: null, error: null })), 'no')
  assert.equal(await revisarPuerta(cliente({ data: null, error: { message: 'x' } })), 'error')
  assert.equal(await revisarPuerta({ rpc: async () => { throw new Error('sin red') } }), 'error')
})

test('las rutas protegidas y la app revisan la puerta', () => {
  for (const f of ['components/ProtectedRoute.jsx', 'components/AppShell.jsx']) {
    assert.match(fuente(f), /puerta !== 'si'\) return <SinPuerta \/>/, f)
  }
})

test('cerrar sesión aquí no cierra la de otras marcas', () => {
  assert.match(fuente('context/AuthContext.jsx'), /signOut\(\{ scope: 'local' \}\)/)
})

test('el muro de pago está apagado', () => {
  assert.equal(MURO_DE_PAGO, false)
  assert.match(fuente('components/AppShell.jsx'), /if \(MURO_DE_PAGO && user && !isFullyActive/)
})

test('cada «Muy pronto» dice su porqué y el perfil nunca está en la lista', () => {
  for (const [id, a] of Object.entries(MUY_PRONTO)) {
    assert.ok(a.titulo && a.porque.length > 20, id)
  }
  assert.equal(muyPronto('profile'), null)
  assert.equal(muyPronto('chat'), MUY_PRONTO.messages)
})

test('cada pantalla envuelta en la lista de rutas existe en «Muy pronto»', () => {
  const ids = [...fuente('App.jsx').matchAll(/<MuyPronto id="([^"]+)"/g)].map((m) => m[1])
  assert.equal(ids.length, 11)
  for (const id of ids) assert.ok(MUY_PRONTO[id], id)
})

test('la letra de íconos nunca enseña el nombre del ícono mientras llega', () => {
  for (const f of ['../index.html', 'pages/Landing.jsx']) {
    const enlaces = fuente(f).match(/https:[^"]*Material\+Symbols[^"]*/g)
    assert.ok(enlaces?.length, f)
    for (const e of enlaces) assert.match(e, /display=block$/, f)
  }
})
