// Contador de visitas de la Matrix (PN-0179). El cargador vive en index.html; aquí
// solo se avisa cuando alguien hace contacto, para que la Matrix lo cuente en
// «Te compran». Qué evento es qué contacto lo decide la Matrix (mk_contador_sitios):
//   · registro        → se creó su cuenta (/join con invitación o /vender)
//   · compra_iniciada → se va a pagar a Mercado Pago (Checkout)
// Escribirle al WhatsApp del negocio cuenta solo. Nunca lleva datos personales:
// solo el nombre del evento. Nunca rompe la página.
export function avisarContacto(evento) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') window.gtag('event', evento)
  } catch {
    /* el contador nunca rompe la página */
  }
}
