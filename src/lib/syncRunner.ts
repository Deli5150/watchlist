import { AppState, Platform } from 'react-native'
import { create } from 'zustand'
import { driveFile } from './drive'
import { googleAvailable, googleFetch, googleSignIn, googleSignOut, SignedOutError } from './google'
import { applySynced, onLocalChange, useStore } from './store'
import { emptyMeta, merge } from './sync'

// Runs Sync with Google, so a change on one device shows up on the others within seconds:
// - a change here is pushed right away (after a short pause, so a burst of taps is one upload);
// - while the app is open and in front, it checks every few seconds whether another device changed
//   the file (one small request: the file's version number), and downloads only when it did;
// - it syncs at once when the app opens, comes back to the front, or the window gets focus.
// One sync = download the file, merge, apply here, upload if changed.

const drive = driveFile(googleFetch)
const PUSH_AFTER_MS = 800
const CHECK_EVERY_MS = 8000

export const useSyncBusy = create<boolean>(() => false)
/** Fetching changes from the cloud (not just sending this device's), shown as the bar at the top. */
export const useSyncPulling = create<boolean>(() => false)

let running: Promise<void> | null = null
let again = false
/** A change here hasn't reached the cloud yet. */
let dirty = false
/** Set when a full sync is wanted (not just a check whether the cloud changed). */
let full = false

/** Syncs now. With `onlyIfChanged`, first checks whether the cloud copy changed and stops if not. */
export function syncNow(onlyIfChanged = false): Promise<void> {
  if (!useStore.getState().sync.enabled) return Promise.resolve()
  if (!onlyIfChanged) full = true
  if (running) {
    again = true
    return running
  }
  running = (async () => {
    try {
      do {
        again = false
        const wantFull = full || dirty
        const pushOnly = dirty && !full
        full = false
        if (!wantFull && !(await cloudChanged())) continue
        useSyncBusy.setState(true)
        if (!pushOnly) useSyncPulling.setState(true)
        await syncOnce()
        useSyncPulling.setState(false)
      } while (again)
    } finally {
      useSyncBusy.setState(false)
      useSyncPulling.setState(false)
      running = null
    }
  })()
  return running
}

async function cloudChanged(): Promise<boolean> {
  try {
    return await drive.changed()
  } catch {
    return true // let the full sync report the problem
  }
}

async function syncOnce(): Promise<void> {
  try {
    drive.id = useStore.getState().sync.fileId ?? null
    const remote = await drive.download()
    const s = useStore.getState()
    const result = merge({ items: s.items, watches: s.watches, settings: s.settings }, s.sync, remote)
    const latest = useStore.getState()
    // Changed here meanwhile: merge again rather than overwrite that change.
    if (latest.sync.at !== s.sync.at || latest.sync.removed !== s.sync.removed) {
      again = true
      full = true
      return
    }
    // Show the other devices' changes first, then send this device's. If the upload fails, the
    // timestamps kept here still say which entries are newer, so the next sync sends them.
    applySynced({
      ...(result.changedLocal ? result.data : {}),
      sync: { ...result.meta, enabled: latest.sync.enabled, email: latest.sync.email, fileId: drive.id ?? undefined }
    })
    useSyncPulling.setState(false) // what's new is on screen; the upload goes on quietly
    const applied = useStore.getState().sync
    if (result.changedRemote) await drive.upload(result.doc)
    // A change made here during the upload still needs sending.
    const now = useStore.getState().sync
    if (now.at === applied.at && now.removed === applied.removed) dirty = false
  } catch (e) {
    const signedOut = e instanceof SignedOutError
    applySynced({ sync: { ...useStore.getState().sync, error: signedOut ? 'Signed out of Google. Turn Sync on again to reconnect.' : (e as Error).message } })
  }
}

let pushTimer: ReturnType<typeof setTimeout> | null = null
let started = false

/** Pushes a change waiting to go up now (the app is going to the background). */
function flush(): void {
  if (!pushTimer) return
  clearTimeout(pushTimer)
  pushTimer = null
  void syncNow(true) // `dirty` makes it a full sync; `true` keeps it a quiet push (no bar)
}

const inFront = (): boolean => {
  if (Platform.OS === 'web' && typeof document !== 'undefined') return document.visibilityState !== 'hidden'
  return AppState.currentState === 'active'
}

/** Starts syncing in the background (call once the store has loaded). Resolves after the first sync. */
export function startSync(): Promise<void> {
  if (started) return Promise.resolve()
  started = true
  onLocalChange(() => {
    dirty = true
    if (pushTimer) clearTimeout(pushTimer)
    pushTimer = setTimeout(() => {
      pushTimer = null
      void syncNow(true)
    }, PUSH_AFTER_MS)
  })
  setInterval(() => {
    if (inFront()) void syncNow(true)
  }, CHECK_EVERY_MS)
  AppState.addEventListener('change', (s) => {
    if (s === 'active') void syncNow()
    else flush()
  })
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    // A desktop window brought back to the front (AppState only notices minimizing).
    window.addEventListener('focus', () => void syncNow(true))
    window.addEventListener('online', () => void syncNow())
    window.addEventListener('pagehide', flush)
  }
  return syncNow()
}

export async function turnOnSync(): Promise<void> {
  if (!googleAvailable()) throw new Error('Sync isn’t set up in this copy of WatchList (it needs a Google OAuth client; see README → Sync with Google).')
  const email = await googleSignIn()
  drive.reset()
  applySynced({ sync: { ...useStore.getState().sync, enabled: true, fileId: undefined, email: email ?? (await drive.email()), error: undefined } })
  await syncNow()
}

export async function turnOffSync(): Promise<void> {
  const meta = useStore.getState().sync
  applySynced({ sync: { ...emptyMeta(), at: meta.at, removed: meta.removed } })
  drive.reset()
  await googleSignOut()
}
