const PATRONES_DE_INSULTO = [
  /\b(?:negro|negra|indio|india|indigena|chino|china)\s+(?:de\s+)?(?:mierda|asco|asqueroso|asquerosa|sucio|sucia)\b/,
  /\b(?:raza|pueblo|gente)\s+(?:(?:es|son|resulta|resultan)\s+)?(?:inferior|primitiva|primitivo)\b/,
  /\bvuelve(?:n)?\s+a\s+tu\s+pais\b/,
  /\b(?:no\s+perteneces|no\s+pertenecen)\s+(?:aqui|aca)\b/,
]

export function contieneInsultoRacista(texto) {
  const normalizado = texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

  return PATRONES_DE_INSULTO.some((patron) => patron.test(normalizado))
}
