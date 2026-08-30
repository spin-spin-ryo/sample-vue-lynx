import { CONFIG } from 'src/config'
import type { GenericErrorModel, HttpResponse } from 'src/services/api'
import { Api, ContentType } from 'src/services/api'

export const limit = 10

// Lynx injects `fetch` as a module argument. Web Preview runs the same module
// in a worker where that argument is currently missing, while the worker's
// native global fetch remains available.
const webGlobal = globalThis as typeof globalThis & { fetch: typeof fetch }
// The Lynx ambient `fetch` type is supplied by the bundler and is not resolved by
// typescript-eslint's isolated program, although vue-tsc validates this adapter.
// eslint-disable-next-line ts/no-unsafe-call, ts/no-unsafe-return
const runtimeFetch: typeof fetch = (...args) => (__WEB__ ? webGlobal.fetch(...args) : fetch(...args))

export const api = new Api({
  baseUrl: `${CONFIG.API_HOST}/api`,
  // eslint-disable-next-line ts/no-unsafe-assignment
  customFetch: runtimeFetch,
  securityWorker: token => token ? { headers: { Authorization: `Token ${String(token)}` } } : {},
  baseApiParams: {
    headers: {
      'content-type': ContentType.Json,
    },
    format: 'json',
  },
})

export function pageToOffset(page: number = 1, localLimit = limit): { limit: number, offset: number } {
  const offset = (page - 1) * localLimit
  return { limit: localLimit, offset }
}

export function isFetchError<E = GenericErrorModel>(e: unknown): e is HttpResponse<unknown, E> {
  return e instanceof Object && 'error' in e
}
