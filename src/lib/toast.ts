export const toast = (message: string) => window.dispatchEvent(new CustomEvent('beans:toast', { detail: message }))
