import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/database.types'

type Client = SupabaseClient<Database>
const buckets = ['agendella-originals', 'agendella-web']
export async function cleanup(db: Client, ids: string[]) {
  if (!ids.length) return
  await Promise.all(
    buckets.map(async (bucket) => {
      const { error } = await db.storage.from(bucket).remove(ids)
      if (error) throw error
    }),
  )
}
export async function upload(db: Client, file: File, id: string) {
  if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    file.size > 12 * 1024 * 1024
  )
    throw Error('Formato ou tamanho inválido')
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1440 / Math.max(image.width, image.height))
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  const web = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error())),
      'image/webp',
      0.84,
    ),
  )
  for (const [bucket, blob] of [
    ['agendella-originals', file],
    ['agendella-web', web],
  ] as const) {
    const { error } = await db.storage
      .from(bucket)
      .upload(id, blob, { contentType: blob.type, cacheControl: '0' })
    if (error) throw error
  }
}
// Only the database may permit deletion. Keep recent uploads from other tabs.
export async function sweep(db: Client) {
  for (const bucket of buckets) {
    const storage = db.storage.from(bucket)
    let offset = 0
    const ids: string[] = []
    while (true) {
      const { data, error } = await storage.list('', { limit: 100, offset })
      if (error) throw error
      for (const row of data) {
        if (!row.created_at || Date.parse(row.created_at) > Date.now() - 86400000) continue
        const result = await db.rpc('detached_media', { object_name: row.name })
        if (result.data === true) ids.push(row.name)
      }
      if (data.length < 100) break
      offset += data.length
    }
    if (ids.length && (await storage.remove(ids)).error) throw Error()
  }
}
