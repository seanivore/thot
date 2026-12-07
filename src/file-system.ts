// Thot — files. Open, Save As, new window, share, and the linked file:
// where the browser allows it (Chromium: Chrome, Edge, Arc, Brave), a file
// opened or saved here stays linked and every edit autosaves back to it.
// Safari and Firefox have no write-back API; there Open reads, Save As
// downloads, exactly as before.

type Handle = FileSystemFileHandle & {
  queryPermission(o: { mode: 'readwrite' }): Promise<PermissionState>
  requestPermission(o: { mode: 'readwrite' }): Promise<PermissionState>
  createWritable(): Promise<{ write(d: string): Promise<void>; close(): Promise<void> }>
}

export const canLink = 'showSaveFilePicker' in window
const AUTOSAVE_MS = 1000
const types = [{ description: 'Markdown', accept: { 'text/markdown': ['.md', '.markdown', '.txt'] } }]

let handle: Handle | null = null
let diskStamp = 0          // lastModified of the file as we last read or wrote it
let written = ''           // content as we last read or wrote it
let timer = 0
let windowId = 'main'

export const linkedName = () => handle?.name ?? null
const title = (dirty: boolean) => { if (handle) document.title = (dirty ? '• ' : '') + handle.name }

// ── Remember the link across reloads (handles are storable in IndexedDB) ──
const db = () => new Promise<IDBDatabase>((ok, fail) => {
  const r = indexedDB.open('thot', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('handles')
  r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error)
})
async function store(h: Handle | null) {
  const tx = (await db()).transaction('handles', 'readwrite').objectStore('handles')
  h ? tx.put(h, windowId) : tx.delete(windowId)
}
/** Re-link this window's file after a reload. Returns its name, if any. */
export async function restoreLink(id: string): Promise<string | null> {
  windowId = id
  if (!canLink) return null
  const r = (await db()).transaction('handles').objectStore('handles').get(id)
  const h = await new Promise<Handle | undefined>((ok) => { r.onsuccess = () => ok(r.result) })
  if (!h) return null
  handle = h
  const file = await h.getFile().catch(() => null)
  if (!file) { await unlink(); return null }
  diskStamp = file.lastModified
  written = await file.text()
  title(false)
  return h.name
}

async function link(h: Handle, content: string, stamp: number) {
  handle = h; written = content; diskStamp = stamp
  title(false)
  await store(h)
}
export async function unlink() { handle = null; await store(null) }

async function write(content: string): Promise<boolean> {
  if (!handle) return false
  if (await handle.queryPermission({ mode: 'readwrite' }) !== 'granted' &&
      await handle.requestPermission({ mode: 'readwrite' }) !== 'granted') return false
  const disk = await handle.getFile()
  if (disk.lastModified !== diskStamp && !confirm(
    `${handle.name} changed on disk since Thot last saved it.\n\nOK: overwrite it with this version.\nCancel: stop autosaving to it (your text stays here).`)) {
    await unlink(); document.title = 'Thot'; return false
  }
  const w = await handle.createWritable()
  await w.write(content); await w.close()
  written = content
  diskStamp = (await handle.getFile()).lastModified
  title(false)
  return true
}

/** Called on every edit: debounced write-back to the linked file. */
export function autosave(content: string) {
  if (!handle) return
  title(content !== written)
  clearTimeout(timer)
  timer = window.setTimeout(() => write(content), AUTOSAVE_MS)
}
/** ⌘S: write now. */
export function saveNow(content: string) { clearTimeout(timer); return write(content) }

/**
 * When Thot regains focus, pick up edits made elsewhere (an IDE, an agent):
 * if the file changed on disk and there are no unsaved edits here, load it.
 */
export async function syncFromDisk(current: string, load: (text: string) => void) {
  if (!handle || current !== written) return
  const disk = await handle.getFile().catch(() => null)
  if (!disk || disk.lastModified === diskStamp) return
  const text = await disk.text()
  written = text; diskStamp = disk.lastModified
  load(text)
}

export async function openFile(setContent: (content: string) => void): Promise<void> {
  try {
    if (canLink) {
      const [h] = await (window as any).showOpenFilePicker({ types, excludeAcceptAllOption: false, multiple: false }) as Handle[]
      const file = await h.getFile()
      const content = await file.text()
      await link(h, content, file.lastModified)
      setContent(content)
      h.requestPermission({ mode: 'readwrite' })   // ask now, while the click still counts
      return
    }
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.md,.markdown,.txt' })
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      setContent(await file.text())
      document.title = file.name
    }
    input.click()
  } catch (err) {
    if ((err as Error).name !== 'AbortError') console.error('Error opening file:', err)
  }
}

export async function saveFileAs(content: string): Promise<void> {
  const suggestedName = handle?.name ?? 'thots.md'
  try {
    if (canLink) {
      const h = await (window as any).showSaveFilePicker({ suggestedName, types }) as Handle
      await link(h, '', 0)
      diskStamp = (await h.getFile()).lastModified
      await write(content)
      return
    }
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([content], { type: 'text/markdown' })), download: suggestedName,
    })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 0)
  } catch (err) {
    if ((err as Error).name !== 'AbortError') console.error('Error saving file:', err)
  }
}

export function newWindow() {
  const url = new URL(window.location.href)
  // A temporary, isolated scratchpad so it never collides with 'main'
  url.searchParams.set('id', 'temp-' + Math.random().toString(36).substring(2, 8))
  window.open(url.href, '_blank', 'noopener,noreferrer')
}

export async function shareDocument(content: string): Promise<void> {
  if (!navigator.share) return alert('Sharing is not supported on this browser.')
  try {
    const title = content.match(/^#{1,6}\s+(.+)$/m)?.[1] ?? 'Thot Note'
    await navigator.share({ title, text: content })
  } catch (err) {
    if ((err as Error).name !== 'AbortError') console.error('Error sharing:', err)
  }
}
