import assert from 'node:assert/strict'
import { test } from 'node:test'
import { driveFile, type AuthFetch } from '../src/lib/drive'
import { emptyDoc } from '../src/lib/sync'

/** A fake Drive app folder holding one file, counting requests. */
function fakeDrive() {
  const state = { id: 'f1', version: 1, body: JSON.stringify({ ...emptyDoc(), updatedAt: 5 }), calls: [] as string[] }
  const ok = (text: string) => ({ status: 200, ok: true, text })
  const fetch: AuthFetch = async (url, init = {}) => {
    state.calls.push(`${init.method ?? 'GET'} ${url.replace(/^https:\/\/www\.googleapis\.com/, '')}`)
    if (url.includes('/files?spaces=appDataFolder')) return ok(JSON.stringify({ files: [{ id: state.id }] }))
    if (!url.includes(`/files/${state.id}`)) return { status: 404, ok: false, text: '{}' }
    if (url.includes('fields=version') && init.method === 'PATCH') {
      state.body = init.body!
      state.version++
      return ok(JSON.stringify({ version: String(state.version) }))
    }
    if (url.includes('fields=version')) return ok(JSON.stringify({ version: String(state.version) }))
    if (url.includes('alt=media')) return ok(state.body)
    return { status: 400, ok: false, text: '{}' }
  }
  return { state, fetch }
}

test('drive: only reports a change when another device wrote the file', async () => {
  const { state, fetch } = fakeDrive()
  const drive = driveFile(fetch)
  assert.equal(await drive.changed(), true) // never downloaded
  assert.equal((await drive.download()).updatedAt, 5)
  assert.equal(await drive.changed(), false)
  await drive.upload({ ...emptyDoc(), updatedAt: 6 }) // our own upload isn't "a change"
  assert.equal(await drive.changed(), false)
  state.version++ // another device
  assert.equal(await drive.changed(), true)
})

test('drive: a remembered file id skips the lookup, and a stale one is looked up again', async () => {
  const { state, fetch } = fakeDrive()
  const drive = driveFile(fetch)
  drive.id = 'f1'
  await drive.download()
  assert.ok(!state.calls.some((c) => c.includes('spaces=appDataFolder')))

  const stale = driveFile(fetch)
  stale.id = 'gone'
  assert.equal((await stale.download()).updatedAt, 5)
  assert.equal(stale.id, 'f1')
})
