// Qué pantallas de CNG+ dicen «Muy pronto» y por qué (PN-0151).
// Para encender una pantalla: borra su renglón de aquí. La pantalla de verdad sigue en su archivo.

// Muro de pago APAGADO: nadie ve cobros ni la suscripción de Mercado Pago.
export const MURO_DE_PAGO = false

export const MUY_PRONTO = {
  feed: { titulo: 'Publicaciones', porque: 'Todavía no hay publicaciones para socios. La abrimos cuando haya contenido nuevo.' },
  messages: { titulo: 'Mensajes', porque: 'Estamos pasando el chat a nuestro sistema nuevo.' },
  create: { titulo: 'Crear publicación', porque: 'Se abre junto con las publicaciones de los socios.' },
  explore: { titulo: 'GoShop', porque: 'La tienda todavía no tiene productos cargados en nuestro sistema nuevo.' },
  network: { titulo: 'Mi red', porque: 'Los referidos se abren después de la tienda, porque sus recompensas salen de las compras.' },
  join: { titulo: 'Registro con código', porque: 'Por ahora solo se entra con una invitación que llega por correo.' },
  vender: { titulo: 'Vender en CNG+', porque: 'El registro de vendedores se abre junto con la tienda.' },
  tienda: { titulo: 'Tiendas', porque: 'Las tiendas todavía no están cargadas en nuestro sistema nuevo.' },
  producto: { titulo: 'Productos', porque: 'Los productos todavía no están cargados en nuestro sistema nuevo.' },
  post: { titulo: 'Publicación', porque: 'Las publicaciones todavía no están abiertas en nuestro sistema nuevo.' },
  'mi-tienda': { titulo: 'Mi tienda', porque: 'El panel del vendedor se abre junto con la tienda.' },
  checkout: { titulo: 'Pagar', porque: 'Todavía no hay compras en línea. No se te va a cobrar nada.' },
  admin: { titulo: 'Administración', porque: 'Este panel se conecta cuando la tienda esté lista.' },
  foto: { titulo: 'Cambiar tu foto', porque: 'Estamos preparando un lugar seguro para guardar las fotos de los socios.' },
  cuenta: { titulo: 'Datos de tu cuenta', porque: 'Todavía no se pueden cambiar desde aquí. Tu nombre y tu correo son los de tu invitación.' },
}

// El chat vive dentro de Mensajes: misma razón.
export function muyPronto(id) {
  return MUY_PRONTO[id === 'chat' ? 'messages' : id] ?? null
}
