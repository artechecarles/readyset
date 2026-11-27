/** Lowercase without accents, so "sala" finds "Sala" and "camera" finds "Càmera". */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}
