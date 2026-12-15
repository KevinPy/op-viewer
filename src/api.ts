import { httpApi } from './store/http'

/** VITE_BACKEND=local → SQLite dans le navigateur (GitHub Pages) ; sinon API Hono + SQLite serveur. */
export const api: typeof httpApi =
  import.meta.env.VITE_BACKEND === 'local' ? (await import('./store/local')).localApi : httpApi
