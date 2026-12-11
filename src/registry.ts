import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export type CategoryId =
  | 'images' | 'pdf' | 'data' | 'developer' | 'text' | 'design'
  | 'files' | 'utilities' | 'security' | 'media' | 'business' | 'career'

export interface Category {
  id: CategoryId
  name: string
  color: string // tile background
  glyph: string
}

export const CATEGORIES: Category[] = [
  { id: 'images', name: 'Images', color: '#dfe3fb', glyph: '▣' },
  { id: 'pdf', name: 'PDF', color: '#fbe0dc', glyph: '❏' },
  { id: 'data', name: 'Data', color: '#dff1e2', glyph: '▤' },
  { id: 'developer', name: 'Developer', color: '#e6e0fa', glyph: '{}' },
  { id: 'text', name: 'Text', color: '#fbf0cf', glyph: 'T' },
  { id: 'design', name: 'Design', color: '#f8dff0', glyph: '◐' },
  { id: 'files', name: 'Files', color: '#d9f0ee', glyph: '▢' },
  { id: 'utilities', name: 'Utilities', color: '#efe7da', glyph: '⚙' },
  { id: 'security', name: 'Security', color: '#dcebf8', glyph: '⚿' },
  { id: 'media', name: 'Media', color: '#fde5d2', glyph: '▶' },
  { id: 'business', name: 'Business', color: '#e9e4dc', glyph: '₹' },
  { id: 'career', name: 'Career', color: '#dff4f8', glyph: '✎' },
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
