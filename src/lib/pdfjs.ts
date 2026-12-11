import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
export { pdfjs }

export async function renderThumb(data: ArrayBuffer, page = 1, width = 140) {
  const task = pdfjs.getDocument({ data: data.slice(0) })
  const doc = await task.promise
  const p = await doc.getPage(page)
  const vp = p.getViewport({ scale: 1 })
  const view = p.getViewport({ scale: width / vp.width })
  const c = document.createElement('canvas')
  c.width = view.width; c.height = view.height
  await p.render({ canvas: c, viewport: view }).promise
  const url = c.toDataURL('image/jpeg', 0.7)
  task.destroy()
  return url
}
