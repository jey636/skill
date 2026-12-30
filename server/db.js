// Keep initialization idempotent for first use and concurrent cold starts.
export async function prepare(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY, category TEXT NOT NULL, date TEXT NOT NULL,
      title TEXT NOT NULL, body TEXT NOT NULL, revision INTEGER NOT NULL,
      created INTEGER NOT NULL
    )`),
    db.prepare('CREATE INDEX IF NOT EXISTS posts_by_date ON posts(date DESC, created DESC)'),
    db.prepare('CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, until INTEGER, count INTEGER)')
  ])
}

export async function read(db, stmt, ...args) {
  const query = () => db.prepare(stmt).bind(...args).all()
  try { return (await query()).results }
  catch (err) {
    if (!String(err).includes('no such table')) throw err
    await prepare(db)
    return (await query()).results
  }
}

export function validPost(p) {
  if (!['blog', 'notes'].includes(p.category) || typeof p.title !== 'string' ||
      typeof p.body !== 'string' || !p.title.trim() || !p.body.trim() ||
      p.title.length > 120 || p.body.length > 80000) return false
  return typeof p.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.date)
    && Number.isFinite(Date.parse(p.date)) && new Date(p.date).toISOString().slice(0,10) === p.date
}
