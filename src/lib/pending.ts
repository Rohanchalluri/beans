// A file dropped on the home page waits here until the chosen tool picks it up.
let pending: File[] | null = null
export const setPending = (files: File[]) => { pending = files }
export function takePending(accept?: string): File[] | null {
  if (!pending) return null
  const files = pending
  pending = null
  if (!accept) return files
  const ok = files.filter((f) => matches(f, accept))
  return ok.length ? ok : null
}

export function matches(file: File, accept: string) {
  const name = file.name.toLowerCase()
  return accept.split(',').map((a) => a.trim().toLowerCase()).some((a) =>
    a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a)
}
