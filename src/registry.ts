import { createElement, lazy, type ComponentType, type LazyExoticComponent } from 'react'

export type CategoryId =
  | 'convert' | 'images' | 'pdf' | 'data' | 'developer' | 'text' | 'design'
  | 'files' | 'utilities' | 'security' | 'media' | 'business' | 'career'

export interface Category {
  id: CategoryId
  name: string
  color: string // soft background
  accent: string // strong color for text/borders
  glyph: string
  blurb: string
}

export const CATEGORIES: Category[] = [
  { id: 'convert', name: 'Converters', color: '#e6dcff', accent: '#6c4cf5', glyph: '⇄', blurb: 'Any file, any format' },
  { id: 'pdf', name: 'PDF', color: '#ffe0e0', accent: '#e8484b', glyph: '❏', blurb: 'Merge, split, shrink' },
  { id: 'images', name: 'Images', color: '#dcefff', accent: '#2f8be6', glyph: '▣', blurb: 'Edit, compress, convert' },
  { id: 'data', name: 'Data', color: '#d6f5ec', accent: '#16a383', glyph: '▤', blurb: 'Tables and spreadsheets' },
  { id: 'developer', name: 'Developer', color: '#efe3ff', accent: '#8f4ce0', glyph: '{}', blurb: 'Encode, format, generate' },
  { id: 'text', name: 'Text', color: '#fff1cc', accent: '#c98a00', glyph: 'T', blurb: 'Count and transform' },
  { id: 'design', name: 'Design', color: '#ffe0f1', accent: '#e0479a', glyph: '◐', blurb: 'Colors and shapes' },
  { id: 'files', name: 'Files', color: '#d9f3f6', accent: '#1597a8', glyph: '▢', blurb: 'Archives and bundles' },
  { id: 'utilities', name: 'Utilities', color: '#ffe8d6', accent: '#e2701e', glyph: '⚙', blurb: 'Handy everyday helpers' },
  { id: 'security', name: 'Security', color: '#dfe6ff', accent: '#4361ee', glyph: '⚿', blurb: 'Passwords and hashes' },
  { id: 'media', name: 'Media', color: '#ffe3d9', accent: '#e85a2c', glyph: '▶', blurb: 'Audio and video' },
  { id: 'business', name: 'Business', color: '#ece6dc', accent: '#8a6a3b', glyph: '₹', blurb: 'Invoices and money' },
  { id: 'career', name: 'Career', color: '#dff4f8', accent: '#1d8fa8', glyph: '✎', blurb: 'Resumes and letters' },
]

export interface Tool {
  id: string
  name: string
  description: string
  category: CategoryId
  keywords?: string[]
  glyph: string
  featured?: boolean
  Component: LazyExoticComponent<ComponentType>
}

const t = (
  id: string,
  name: string,
  category: CategoryId,
  glyph: string,
  description: string,
  load: () => Promise<{ default: ComponentType }>,
  opts: { featured?: boolean; keywords?: string[] } = {},
): Tool => ({ id, name, category, glyph, description, Component: lazy(load), ...opts })

// same component, different starting setup
function withProps<P extends object>(load: () => Promise<{ default: ComponentType<P> }>, props: P) {
  return () => load().then((m) => ({ default: () => createElement(m.default, props) }))
}
const data = (from: string, to: string) => withProps(() => import('./tools/convert/DataConverter'), { from, to } as never)
const media = (mode: string) => withProps(() => import('./tools/convert/MediaConverter'), { mode } as never)

export const TOOLS: Tool[] = [
  // Core tools, shown first on the home page.
  t('photo-editor', 'Photo Editor', 'images', '✦', 'Adjust brightness, contrast and color, rotate, flip and resize photos.', () => import('./tools/PhotoEditor'), { featured: true, keywords: ['crop', 'filter', 'rotate', 'resize'] }),
  t('image-compressor', 'Image Compressor', 'images', '⇲', 'Shrink JPG, PNG and WebP files in bulk with a quality slider.', () => import('./tools/ImageCompressor'), { featured: true, keywords: ['reduce', 'size', 'jpg', 'png'] }),
  t('image-converter', 'Image Converter', 'images', '⇄', 'Convert images between PNG, JPG and WebP.', () => import('./tools/ImageConverter'), { featured: true, keywords: ['png', 'jpg', 'webp', 'format'] }),
  t('merge-pdf', 'Merge PDF', 'pdf', '⧉', 'Combine several PDFs into one, in the order you choose.', () => import('./tools/MergePdf'), { featured: true, keywords: ['combine', 'join'] }),
  t('split-pdf', 'Split PDF', 'pdf', '✂', 'Pull out page ranges or split every page into its own file.', () => import('./tools/SplitPdf'), { featured: true, keywords: ['extract', 'pages'] }),
  t('compress-pdf', 'Compress PDF', 'pdf', '⇘', 'Make PDFs smaller by optimizing structure or re-rendering pages.', () => import('./tools/CompressPdf'), { featured: true, keywords: ['reduce', 'size', 'shrink'] }),
  t('csv-studio', 'CSV Studio', 'data', '▦', 'Open, search, sort and edit CSV files, then export CSV or JSON.', () => import('./tools/CsvStudio'), { featured: true, keywords: ['spreadsheet', 'table', 'excel'] }),
  t('json-formatter', 'JSON Formatter', 'developer', '{ }', 'Validate, pretty-print, minify and sort JSON.', () => import('./tools/JsonFormatter'), { featured: true, keywords: ['beautify', 'minify', 'validate'] }),
  t('password-generator', 'Password Generator', 'security', '✱', 'Create strong random passwords and passphrases.', () => import('./tools/PasswordGenerator'), { featured: true, keywords: ['random', 'secure'] }),
  t('unit-converter', 'Unit Converter', 'utilities', '⇆', 'Length, weight, temperature, area, volume, speed, data and time.', () => import('./tools/UnitConverter'), { featured: true, keywords: ['convert', 'measure'] }),
  t('zip-creator', 'ZIP Creator', 'files', '⬚', 'Bundle files into a ZIP, or open a ZIP and extract files.', () => import('./tools/ZipCreator'), { featured: true, keywords: ['archive', 'compress', 'unzip', 'extract'] }),
  t('word-counter', 'Word Counter', 'text', '≡', 'Count words, characters, sentences and reading time.', () => import('./tools/WordCounter'), { featured: true, keywords: ['characters', 'count'] }),

  // Converters
  t('images-to-pdf', 'Images to PDF', 'convert', 'PDF', 'Turn JPG, PNG and other images into a single PDF.', () => import('./tools/convert/ImagesToPdf'), { keywords: ['jpg to pdf', 'png to pdf', 'photo'] }),
  t('pdf-to-images', 'PDF to Images', 'convert', 'IMG', 'Save every PDF page as a PNG or JPG.', () => import('./tools/convert/PdfToImages'), { keywords: ['pdf to jpg', 'pdf to png'] }),
  t('pdf-to-text', 'PDF to Text', 'convert', 'TXT', 'Pull all the text out of a PDF.', () => import('./tools/convert/PdfToText'), { keywords: ['extract', 'txt'] }),
  t('text-to-pdf', 'Text to PDF', 'convert', 'PDF', 'Turn plain text into a clean, paginated PDF.', () => import('./tools/convert/TextToPdf'), { keywords: ['txt to pdf'] }),
  t('word-to-html', 'Word to HTML / Text', 'convert', 'DOC', 'Convert .docx files to HTML, Markdown or plain text.', () => import('./tools/convert/WordConverter'), { keywords: ['docx', 'word to text', 'word to markdown'] }),
  t('markdown-to-html', 'Markdown to HTML', 'convert', 'MD', 'Convert Markdown to HTML with a live preview.', withProps(() => import('./tools/convert/MarkdownHtml'), { initial: 'md2html' as const }), { keywords: ['md'] }),
  t('html-to-markdown', 'HTML to Markdown', 'convert', 'MD', 'Convert HTML into clean Markdown.', withProps(() => import('./tools/convert/MarkdownHtml'), { initial: 'html2md' as const }), { keywords: ['md'] }),
  t('heic-to-jpg', 'HEIC to JPG', 'convert', 'HEIC', 'Convert iPhone HEIC photos to JPG or PNG.', () => import('./tools/convert/HeicToJpg'), { keywords: ['iphone', 'heif', 'apple'] }),
  t('svg-to-png', 'SVG to PNG', 'convert', 'SVG', 'Render SVG files to PNG, JPG or WebP at any size.', () => import('./tools/convert/SvgToPng'), { keywords: ['vector', 'rasterize'] }),
  t('image-to-ico', 'Image to ICO', 'convert', 'ICO', 'Make a multi-size .ico favicon from any image.', () => import('./tools/convert/ImageToIco'), { keywords: ['favicon', 'icon'] }),
  t('csv-to-json', 'CSV to JSON', 'convert', 'CSV', 'Convert CSV rows into a JSON array.', data('csv', 'json')),
  t('json-to-csv', 'JSON to CSV', 'convert', 'JSON', 'Flatten JSON into a CSV table.', data('json', 'csv')),
  t('excel-to-csv', 'Excel to CSV', 'convert', 'XLS', 'Convert .xlsx spreadsheets to CSV.', data('xlsx', 'csv'), { keywords: ['xlsx', 'spreadsheet'] }),
  t('excel-to-json', 'Excel to JSON', 'convert', 'XLS', 'Convert .xlsx spreadsheets to JSON.', data('xlsx', 'json'), { keywords: ['xlsx', 'spreadsheet'] }),
  t('csv-to-excel', 'CSV to Excel', 'convert', 'XLS', 'Turn a CSV file into an .xlsx spreadsheet.', data('csv', 'xlsx'), { keywords: ['xlsx', 'spreadsheet'] }),
  t('json-to-excel', 'JSON to Excel', 'convert', 'XLS', 'Turn JSON data into an .xlsx spreadsheet.', data('json', 'xlsx'), { keywords: ['xlsx', 'spreadsheet'] }),
  t('json-to-yaml', 'JSON to YAML', 'convert', 'YML', 'Convert JSON to YAML.', data('json', 'yaml'), { keywords: ['yml'] }),
  t('yaml-to-json', 'YAML to JSON', 'convert', 'YML', 'Convert YAML to JSON.', data('yaml', 'json'), { keywords: ['yml'] }),
  t('xml-to-json', 'XML to JSON', 'convert', 'XML', 'Convert XML documents to JSON.', data('xml', 'json')),
  t('json-to-xml', 'JSON to XML', 'convert', 'XML', 'Convert JSON to XML.', data('json', 'xml')),
  t('video-converter', 'Video Converter', 'convert', '▶', 'Convert between MP4, WebM, MOV, MKV and AVI, and resize.', media('video'), { keywords: ['mp4', 'webm', 'mov', 'mkv', 'avi'] }),
  t('audio-converter', 'Audio Converter', 'convert', '♪', 'Convert between MP3, WAV, M4A, OGG, Opus and FLAC.', media('audio'), { keywords: ['mp3', 'wav', 'm4a', 'flac', 'ogg'] }),
  t('video-to-audio', 'Video to Audio', 'convert', '♫', 'Extract the soundtrack from a video as MP3, WAV and more.', media('extract'), { keywords: ['mp4 to mp3', 'extract audio'] }),
  t('video-to-gif', 'Video to GIF', 'convert', 'GIF', 'Turn a video clip into an animated GIF.', media('gif'), { keywords: ['animated', 'mp4 to gif'] }),

  // Quick extras.
  t('base64', 'Base64 Encode / Decode', 'developer', 'b64', 'Encode or decode text and files as Base64.', () => import('./tools/Base64Tool'), { keywords: ['encode', 'decode'] }),
  t('hash-generator', 'Hash Generator', 'security', '#', 'SHA-1, SHA-256, SHA-384 and SHA-512 for text or files.', () => import('./tools/HashGenerator'), { keywords: ['sha', 'checksum'] }),
  t('uuid-generator', 'UUID Generator', 'developer', 'id', 'Generate random v4 UUIDs in bulk.', () => import('./tools/UuidGenerator'), { keywords: ['guid', 'random'] }),
  t('case-converter', 'Case Converter', 'text', 'Aa', 'UPPER, lower, Title, camelCase, snake_case and more.', () => import('./tools/CaseConverter'), { keywords: ['uppercase', 'lowercase', 'title'] }),
  t('url-encoder', 'URL Encode / Decode', 'developer', '%', 'Percent-encode or decode URLs and query strings.', () => import('./tools/UrlEncoder'), { keywords: ['uri', 'percent'] }),
  t('timestamp-converter', 'Timestamp Converter', 'developer', '⏱', 'Convert Unix timestamps to dates and back.', () => import('./tools/TimestampConverter'), { keywords: ['epoch', 'unix', 'date'] }),
]

export const toolById = (id: string) => TOOLS.find((x) => x.id === id)
export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id)
export const toolsIn = (id: CategoryId) => TOOLS.filter((x) => x.category === id)

export function searchTools(q: string): Tool[] {
  const s = q.trim().toLowerCase()
  if (!s) return TOOLS
  const words = s.split(/\s+/)
  return TOOLS.map((tool) => {
    const hay = [tool.name, tool.description, tool.category, ...(tool.keywords ?? [])].join(' ').toLowerCase()
    if (!words.every((w) => hay.includes(w))) return null
    const score = tool.name.toLowerCase().startsWith(s) ? 0 : tool.name.toLowerCase().includes(s) ? 1 : 2
    return { tool, score }
  })
    .filter((x): x is { tool: Tool; score: number } => x !== null)
    .sort((a, b) => a.score - b.score)
    .map((x) => x.tool)
}
