// La puerta «CNG+» de la Matrix (PN-0151). Las cuentas son las mismas en todas las marcas,
// así que tener contraseña no basta: hace falta la puerta CNG+ activa.

export const SIN_PUERTA = 'Esta cuenta no tiene acceso a CNG+. Se entra solo por invitación.'
export const PUERTA_NO_REVISADA = 'No pudimos revisar tu acceso. Intenta de nuevo en un momento.'

/** 'si' | 'no' | 'error'. Ante la duda no deja pasar. */
export async function revisarPuerta(cliente) {
  try {
    const { data, error } = await cliente.rpc('cng_tiene_puerta')
    if (error) return 'error'
    return data === true ? 'si' : 'no'
  } catch {
    return 'error'
  }
}
