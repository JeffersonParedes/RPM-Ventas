export function generarNumeroVenta(ultimoNumero?: string): string {
  const año = new Date().getFullYear()

  if (!ultimoNumero) {
    return `VNT-${año}-00001`
  }

  const partes = ultimoNumero.split("-")
  const ultimoCorrelativo = Number.parseInt(partes[2] || "0")
  const nuevoCorrelativo = (ultimoCorrelativo + 1).toString().padStart(5, "0")

  return `VNT-${año}-${nuevoCorrelativo}`
}
