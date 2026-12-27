import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyMeta, merge } from '../src/lib/sync'
import type { LibraryItem, Settings, Watch } from '../src/lib/types'

const item = (id: number): LibraryItem => ({ id: `tv:${id}`, type: 'tv', tmdbId: id, title: `Show ${id}`, poster: null, backdrop: null, year: '', genres: [], status: 'watching', addedAt: 1, statusAt: 1, rating: 0, favorite: false, skippedSeasons: [] })
const watch = (id: number, e: number, at = 1): Watch => ({ id: `tv:${id}:1:${e}`, itemId: `tv:${id}`, season: 1, episode: e, at, runtime: 40 })
const settings = { theme: 'cinema', region: 'US', language: 'en-US', notifications: true, markPrevious: 'ask' } as unknown as Settings

/** This device's data synced once, so local and cloud agree. */
function synced() {
  const local = { items: [item(1)], watches: [watch(1, 1)], settings }
  const first = merge(local, emptyMeta(), { version: 1, updatedAt: 0, entries: {}, removed: {} }, 100)
  return { local, meta: first.meta, doc: first.doc }
}

test('nothing changed on either side: nothing to apply or upload', () => {
  const { local, meta, doc } = synced()
  const r = merge(local, meta, doc, 200)
  assert.equal(r.changedLocal, false)
  assert.equal(r.changedRemote, false)
})

test('an episode marked on another device comes down, and nothing goes back up', () => {
  const { local, meta, doc } = synced()
  const w = watch(1, 2, 150)
  const remote = { ...doc, entries: { ...doc.entries, [`watches:${w.id}`]: { at: 150, value: w } } }
  const r = merge(local, meta, remote, 200)
  assert.equal(r.changedLocal, true)
  assert.equal(r.changedRemote, false)
  assert.deepEqual(r.data.watches.map((x) => x.id), ['tv:1:1:1', 'tv:1:1:2'])
})

test('an episode marked here goes up, and nothing changes here', () => {
  const { local, meta, doc } = synced()
  const w = watch(1, 2, 150)
  const mine = { ...local, watches: [...local.watches, w] }
  const r = merge(mine, { ...meta, at: { ...meta.at, [`watches:${w.id}`]: 150 } }, doc, 200)
  assert.equal(r.changedLocal, false)
  assert.equal(r.changedRemote, true)
  assert.equal(r.doc.entries[`watches:${w.id}`].value, w)
})

test('a removal on another device comes down', () => {
  const { local, meta, doc } = synced()
  const { ['watches:tv:1:1:1']: _, ...entries } = doc.entries
  const r = merge(local, meta, { ...doc, entries, removed: { 'watches:tv:1:1:1': 150 } }, 200)
  assert.equal(r.changedLocal, true)
  assert.equal(r.changedRemote, false)
  assert.deepEqual(r.data.watches, [])
})
