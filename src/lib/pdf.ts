// "1-3, 5, 8-" -> [[0,1,2],[4],[7..end]]
export function parseRanges(input: string, total: number): number[][] {
  const groups: number[][] = []
  for (const part of input.split(',').map((s) => s.trim()).filter(Boolean)) {
    const m = /^(\d*)\s*-\s*(\d*)$/.exec(part)
    let a: number, b: number
    if (m) { a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : total }
    else if (/^\d+$/.test(part)) { a = b = +part }
    else throw new Error(`“${part}” is not a valid range`)
    if (a < 1 || b > total || a > b) throw new Error(`“${part}” is outside pages 1–${total}`)
    groups.push(Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i))
  }
  if (!groups.length) throw new Error('Enter at least one page or range')
  return groups
}

export const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' })
