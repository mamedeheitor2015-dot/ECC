/** Dia da semana e hora em Petrolina (UTC-3, sem horário de verão). */
export function dentroDoHorario(agora: Date, abre: number, fecha: number) {
  const local = new Date(agora.getTime() - 3 * 3600_000);
  const dia = local.getUTCDay();
  const hora = local.getUTCHours();
  return dia !== 0 && hora >= abre && hora < fecha;
}
