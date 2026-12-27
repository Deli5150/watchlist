import { emptyDoc, SYNC_FILE, type SyncDoc } from './sync'

// The sync file in Google Drive's hidden app folder, over a fetch that adds the user's access token.

const DRIVE = 'https://www.googleapis.com/drive/v3'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3'

export type AuthFetch = (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<{ status: number; ok: boolean; text: string }>

async function driveError(res: { status: number; text: string }, what: string): Promise<Error> {
  let e: { message?: string; status?: string; errors?: Array<{ reason?: string }> } | undefined
  try {
    e = (JSON.parse(res.text) as { error?: typeof e }).error
  } catch {}
  const reasons = [e?.status, ...(e?.errors ?? []).map((x) => x.reason)].filter(Boolean).join(' ')
  if (/SERVICE_DISABLED|accessNotConfigured/.test(reasons) || /has not been used in project|is disabled/i.test(e?.message ?? '')) {
    return new Error("The Google Drive API isn't turned on for WatchList's Google Cloud project. Enable it at https://console.cloud.google.com/apis/library/drive.googleapis.com, wait a minute, then sync again.")
  }
  if (/insufficientPermissions|ACCESS_TOKEN_SCOPE_INSUFFICIENT|insufficient authentication scopes/i.test(`${reasons} ${e?.message ?? ''}`)) {
    return new Error('WatchList wasn’t given access to its Google Drive folder. Turn Sync off and on again, and leave the Drive box ticked on Google’s page.')
  }
  return new Error(`Google Drive ${what} failed (HTTP ${res.status}${e?.message ? `: ${e.message}` : ''})`)
}

// Google compresses its answers (the sync file shrinks about 8×) when the app's name says it takes
// gzip; the phone and desktop network stacks ask for gzip and unpack it themselves.
const GZIP = { 'User-Agent': 'WatchList (gzip)' }

export function driveFile(rawFetch: AuthFetch) {
  const authFetch: AuthFetch = (url, init = {}) => rawFetch(url, { ...init, headers: { ...GZIP, ...init.headers } })
  let fileId: string | null = null
  /** Drive's version number of the file as we last downloaded or uploaded it. */
  let known: string | null = null

  async function findFile(): Promise<string | null> {
    if (fileId) return fileId
    const q = encodeURIComponent(`name='${SYNC_FILE}'`)
    const res = await authFetch(`${DRIVE}/files?spaces=appDataFolder&q=${q}&fields=files(id)&pageSize=10`, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw await driveError(res, 'lookup')
    fileId = (JSON.parse(res.text) as { files?: Array<{ id: string }> }).files?.[0]?.id ?? null
    return fileId
  }

  async function version(id: string): Promise<string | null> {
    const res = await authFetch(`${DRIVE}/files/${id}?fields=version`, { headers: { Accept: 'application/json' } })
    if (res.status === 404) {
      fileId = null
      return null
    }
    if (!res.ok) throw await driveError(res, 'check')
    return (JSON.parse(res.text) as { version?: string }).version ?? null
  }

  return {
    /** The file's id, to remember between launches (skips the lookup). */
    get id() {
      return fileId
    },
    set id(v: string | null) {
      if (v && !fileId) fileId = v
    },

    /** True when the file may have changed since we last downloaded or uploaded it (one small request). */
    async changed(): Promise<boolean> {
      if (!known) return true
      const id = await findFile()
      if (!id) return true
      return (await version(id)) !== known
    },

    async download(retry = false): Promise<SyncDoc> {
      const id = await findFile()
      if (!id) return emptyDoc()
      // Note the version before downloading: if it changes meanwhile, the next check sees it.
      const [v, res] = await Promise.all([version(id).catch(() => null), authFetch(`${DRIVE}/files/${id}?alt=media`)])
      if (res.status === 404) {
        // A remembered id that's gone: look the file up again before deciding there isn't one.
        fileId = null
        known = null
        return retry ? emptyDoc() : this.download(true)
      }
      known = v
      if (!res.ok) throw await driveError(res, 'download')
      let doc: Partial<SyncDoc> | null = null
      try {
        doc = JSON.parse(res.text) as Partial<SyncDoc>
      } catch {}
      return { ...emptyDoc(), ...doc, entries: { ...doc?.entries }, removed: { ...doc?.removed } }
    },

    async upload(doc: SyncDoc): Promise<void> {
      const body = JSON.stringify(doc)
      const id = await findFile()
      if (id) {
        const res = await authFetch(`${UPLOAD}/files/${id}?uploadType=media&fields=version`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body })
        if (res.ok) {
          known = (JSON.parse(res.text) as { version?: string }).version ?? null
          return
        }
        if (res.status !== 404) throw await driveError(res, 'upload')
        fileId = null
      }
      const boundary = `watchlist${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`
      const multipart =
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: SYNC_FILE, parents: ['appDataFolder'] })}\r\n` +
        `--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`
      const res = await authFetch(`${UPLOAD}/files?uploadType=multipart&fields=id,version`, { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${boundary}` }, body: multipart })
      if (!res.ok) throw await driveError(res, 'upload')
      const made = JSON.parse(res.text) as { id: string; version?: string }
      fileId = made.id
      known = made.version ?? null
    },

    async email(): Promise<string | undefined> {
      const res = await authFetch(`${DRIVE}/about?fields=user(emailAddress)`, { headers: { Accept: 'application/json' } }).catch(() => null)
      if (!res?.ok) return undefined
      return (JSON.parse(res.text) as { user?: { emailAddress?: string } }).user?.emailAddress
    },

    reset() {
      fileId = null
      known = null
    }
  }
}
