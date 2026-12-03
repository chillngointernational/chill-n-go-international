// Pruebas del contador de visitas (PN-0179), sin dependencias: npm test
// El cargador de index.html corre de verdad en un navegador simulado (node:vm).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const raiz = new URL('../../', import.meta.url)
const HTML = readFileSync(new URL('index.html', raiz), 'utf8')
const fuente = (ruta) => readFileSync(new URL(ruta, raiz), 'utf8')
const CONTADOR_URL = 'https://www.chillngomatrix.com/contador.js'
const scripts = [...HTML.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
const CARGADOR = scripts.find((s) => s.includes(CONTADOR_URL)) || ''

function correr(ruta = '/', query = '') {
  const pedidos = [], oyentes = {}, guardado = {}, timers = []
  const nodo = () => { const attrs = {}; return { attrs, setAttribute: (k, v) => { attrs[k] = String(v) } } }
  const w = {
    location: { pathname: ruta, search: query },
    localStorage: { setItem: (k, v) => { guardado[k] = String(v) } },
    URLSearchParams,
    addEventListener: (t, f) => { (oyentes[t] = oyentes[t] || []).push(f) },
    removeEventListener: (t, f) => { oyentes[t] = (oyentes[t] || []).filter((x) => x !== f) },
    setTimeout: (f) => { timers.push(f); return timers.length },
    document: {
      addEventListener: (t, f) => { (oyentes['doc:' + t] = oyentes['doc:' + t] || []).push(f) },
      createElement: () => nodo(),
      head: { appendChild: (n) => pedidos.push(n) },
    },
  }
  w.window = w
  vm.runInNewContext(CARGADOR, w)
  const disparar = (t) => (oyentes[t] || []).slice().forEach((f) => f({ type: t }))
  const contador = () => pedidos.filter((n) => n.src === CONTADOR_URL)
  const clic = (href) => (oyentes['doc:click'] || []).forEach((f) => f({ target: { closest: () => ({ href }) } }))
  return { w, pedidos, oyentes, guardado, timers, disparar, contador, clic }
}

test('el cargador está en el <head>, antes de la app', () => {
  assert.ok(CARGADOR, 'falta el cargador del contador en index.html')
  const i = HTML.indexOf(CONTADOR_URL)
  assert.ok(i > 0 && i < HTML.indexOf('</head>'))
  assert.ok(i < HTML.indexOf('/src/main.jsx'))
})

test('carga el contador en el primer toque, con la página de entrada y el ?o=', () => {
  const h = correr('/tienda/mi-tienda', '?o=wa&x=1')
  assert.equal(h.contador().length, 0, 'nada antes del primer toque')
  h.disparar('pointerdown')
  h.disparar('scroll')
  const [k, ...otros] = h.contador()
  assert.ok(k)
  assert.equal(otros.length, 0, 'se pide una sola vez')
  assert.equal(k.async, true)
  assert.equal(k.attrs['data-entrada'], '/tienda/mi-tienda')
  assert.equal(k.attrs['data-o'], 'wa')
  assert.equal(k.attrs['data-no-contar'], '/admin')
  assert.equal(k.attrs['data-toque'], '1')
})

test('a los 15 s carga sin data-toque (espera un toque para contar)', () => {
  const h = correr('/')
  assert.equal(h.timers.length, 1)
  h.timers[0]()
  assert.equal(h.contador().length, 1)
  assert.equal(h.contador()[0].attrs['data-toque'], undefined)
})

test('/admin no carga nada y marca el navegador', () => {
  for (const ruta of ['/admin', '/Admin/clientes']) {
    const h = correr(ruta)
    h.disparar('pointerdown')
    assert.equal(h.contador().length, 0, ruta)
    assert.equal(h.guardado.mx_no_contar, '1', ruta)
  }
})

test('WhatsApp: escribirle al negocio cuenta, compartir no', () => {
  const h = correr('/')
  h.clic('https://wa.me/5215512345678?text=Hola')
  h.clic('https://api.whatsapp.com/send?phone=5215512345678')
  h.clic('https://wa.me/?text=mira%20esta%20vela')
  h.clic('https://api.whatsapp.com/send?text=mira')
  assert.deepEqual([...h.w.mxCola], ['whatsapp_enlace', 'whatsapp_enlace'])
})

test('deja un gtag que solo guarda en dataLayer (el contador lo escucha)', () => {
  const h = correr('/')
  assert.equal(typeof h.w.gtag, 'function')
  h.w.gtag('event', 'cotizacion_enviada')
  assert.equal(h.w.dataLayer.length, 1)
  assert.deepEqual([...h.w.dataLayer[0]], ['event', 'cotizacion_enviada'])
  assert.equal(h.pedidos.length, 0, 'el gtag no pide nada a Google')
})

test('avisarContacto manda el evento por gtag y nunca rompe', async () => {
  const { avisarContacto } = await import('./contador.js')
  const llamadas = []
  globalThis.window = { gtag: (...a) => llamadas.push(a) }
  avisarContacto('compra_iniciada')
  assert.deepEqual(llamadas, [['event', 'compra_iniciada']])
  globalThis.window = { gtag: () => { throw new Error('x') } }
  assert.doesNotThrow(() => avisarContacto('compra_iniciada'))
  globalThis.window = {}
  assert.doesNotThrow(() => avisarContacto('compra_iniciada'))
  delete globalThis.window
})

test('solo las páginas públicas piden el contador; las de la cuenta no (ni marcan el navegador)', () => {
  const publicas = ['/', '/vender', '/join', '/tienda/mi-tienda', '/producto/123', '/post/abc', '/sobre-nosotros',
    '/como-funciona', '/preguntas-frecuentes', '/como-ser-vendedor', '/requisitos-vendedor', '/terminos', '/privacidad', '/Tienda/X/']
  for (const ruta of publicas) {
    const h = correr(ruta)
    h.disparar('pointerdown')
    assert.equal(h.contador().length, 1, ruta)
  }
  const privadas = ['/app/feed', '/app', '/mi-tienda', '/mi-tienda/ventas', '/checkout', '/dashboard', '/login',
    '/reset-password', '/tienda', '/tienda/a/b', '/vendedores']
  for (const ruta of privadas) {
    const h = correr(ruta)
    h.disparar('pointerdown')
    assert.equal(h.contador().length, 0, ruta)
    assert.equal(h.guardado.mx_no_contar, undefined, ruta)
    assert.equal(h.oyentes['doc:click'], undefined, ruta)
  }
})

test('registrarse (invitación y vendedor) avisa «registro» solo cuando la cuenta ya se creó', () => {
  for (const archivo of ['src/pages/Join.jsx', 'src/pages/SellerSignup.jsx']) {
    const s = fuente(archivo)
    const aviso = s.indexOf("avisarContacto('registro')")
    assert.ok(aviso > 0, archivo)
    assert.equal(s.split('avisarContacto(').length - 1, 1, archivo)
    assert.ok(aviso > s.indexOf('if (!res.ok)'), archivo + ': después de revisar que se creó')
    assert.ok(aviso < s.indexOf('await signIn(email.trim(), password)'), archivo)
  }
})

test('iniciar una compra avisa «compra_iniciada» solo con el pago de Mercado Pago listo', () => {
  const s = fuente('src/pages/Checkout.jsx')
  const aviso = s.indexOf("avisarContacto('compra_iniciada')")
  assert.ok(aviso > 0)
  assert.equal(s.split('avisarContacto(').length - 1, 1)
  assert.ok(aviso > s.indexOf('if (data?.init_point)'))
  assert.ok(aviso < s.indexOf('window.location.href = data.init_point'))
})
