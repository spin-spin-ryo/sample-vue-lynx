export interface StorageBackend {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

export class MemoryStorageBackend implements StorageBackend {
  private readonly values = new Map<string, string>()

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value)
  }

  removeItem(key: string): void {
    this.values.delete(key)
  }
}

const defaultStorageBackend = new MemoryStorageBackend()

export default class Storage<T = unknown> {
  private readonly key: string
  private readonly storage: StorageBackend

  constructor(key: string, storage: StorageBackend = defaultStorageBackend) {
    this.key = key
    this.storage = storage
  }

  get(): T | null {
    try {
      const value = this.storage.getItem(this.key)
      if (value === null)
        return null
      return JSON.parse(value) as T
    }
    catch {
      return null
    }
  }

  set(value: T): void {
    const strValue = JSON.stringify(value)
    this.storage.setItem(this.key, strValue)
  }

  remove(): void {
    this.storage.removeItem(this.key)
  }
}
