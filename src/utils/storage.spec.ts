import { beforeAll, describe, expect, it } from 'vitest'
import Storage, { MemoryStorageBackend } from './storage'

describe('# Storage', () => {
  const DATA = { foo: 'bar' }
  const KEY = 'key'

  const storage = new Storage<typeof DATA>(KEY)

  beforeAll(() => {
    storage.remove()
  })

  it('should be called with correct key', () => {
    expect(storage.get()).toBeNull()
  })

  it('should be set value correctly', () => {
    storage.set(DATA)

    expect(storage.get()).toEqual(DATA)
  })

  it('should be remove correctly', () => {
    storage.remove()

    expect(storage.get()).toBeNull()
  })

  it('isolates values in the injected backend', () => {
    const first = new Storage<typeof DATA>(KEY, new MemoryStorageBackend())
    const second = new Storage<typeof DATA>(KEY, new MemoryStorageBackend())

    first.set(DATA)

    expect(first.get()).toEqual(DATA)
    expect(second.get()).toBeNull()
  })

  it('returns null for malformed persisted JSON', () => {
    const backend = new MemoryStorageBackend()
    backend.setItem(KEY, 'not-json')

    expect(new Storage(KEY, backend).get()).toBeNull()
  })
})
