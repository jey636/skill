import { prepare, read, validPost } from '../../server/db.js'

const encode = text => new TextEncoder().encode(text)
const ttl = 12 * 3600
const cookie = '__Host-island'
function json(data, status = 200, token) {
  const headers = { 'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff' }
  if (token !== undefined) headers['Set-Cookie'] =
    `${cookie}=${token}; HttpOnly; Secure; Path=/; SameSite=Strict; Max-Age=${token ? ttl : 0}`
  return Response.json(data, { status, headers })
}
const fail = (error, status) => json({error}, status)

async function auth(secret, request) {
  const key = await crypto.subtle.importKey('raw', encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign','verify'])
  const value = request.headers.get('cookie')?.split(/;\s*/).find(t => t.startsWith(cookie+'='))?.slice(cookie.length+1)
  const [end, mac] = (value || '').split('.')
  const message = expiry => encode('island-session:' + new URL(request.url).host + ':' + expiry)
  const loggedIn = !!(Number(end) > Date.now() && /^[a-f0-9]{64}$/.test(mac) &&
    await crypto.subtle.verify('HMAC', key, Uint8Array.from(mac.match(/../g), b => parseInt(b,16)), message(end)))
  return {
    loggedIn,
    async issue() {
      const expiry = Date.now() + ttl * 1000
      const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, message(expiry)))
      return expiry + '.' + Array.from(sig, n => n.toString(16).padStart(2,'0')).join('')
    }
  }
}

async function handle({request, env}) {
  const url = new URL(request.url)
  const action = url.pathname.slice(5)
  const db = env.DB
  const secret = env.ADMIN_PASSWORD
  const ready = !!db && typeof secret === 'string' && secret.length >= 16
  const method = request.method
  if (method === 'GET' && action === 'posts') {
    if (!db) return json([])
    const q = (url.searchParams.get('q') || '').trim().slice(0,100)
    const filter = q ? "WHERE instr(lower(title || ' ' || date || ' ' || body), lower(?)) > 0" : ''
    const sql = `SELECT id,category,date,title,revision FROM posts ${filter} ORDER BY date DESC, created DESC`
    return json(await read(db, sql, ...(q ? [q] : [])))
  }
  if (method !== 'GET' && (request.headers.get('Origin') !== url.origin ||
    request.headers.get('Content-Type')?.split(';')[0] !== 'application/json')) return fail('请求来源无效',403)
  if (action === 'logout' && method === 'POST') return json({ok:true},200,'')
  if (!ready) return fail('后台还未配置完成。请绑定 D1 数据库 DB 并设置至少 16 位的 ADMIN_PASSWORD。',503)
  const session = await auth(secret,request)
  if (action === 'session' && method === 'GET') return json({loggedIn:session.loggedIn})
  if (action === 'login' && method === 'POST') {
    await prepare(db)
    const now = Date.now()
    const id = request.headers.get('CF-Connecting-IP') || 'local'
    const [, result] = await db.batch([
      db.prepare('DELETE FROM attempts WHERE until <= ?').bind(now),
      db.prepare(`INSERT INTO attempts(key,until,count) VALUES(?,?,1)
        ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count`).bind(id,now+600000)
    ])
    if (result.results[0].count > 10) return fail('尝试次数过多，请十分钟后再试。',429)
    const data = await request.json().catch(()=>null)
    if (typeof data?.password !== 'string' || data.password.length > 1024) return fail('密码错误',401)
    const digest = t => crypto.subtle.digest('SHA-256',encode(t))
    if (!crypto.subtle.timingSafeEqual(await digest(data.password),await digest(secret))) return fail('密码错误',401)
    await db.prepare('DELETE FROM attempts WHERE key = ?').bind(id).run()
    return json({loggedIn:true},200,await session.issue())
  }
  if (!session.loggedIn) return fail('请先登录',401)
  if (action === 'posts' && method === 'POST') {
    const p = await request.json().catch(()=>null)
    if (!p || !validPost(p)) return fail('请检查标题、日期和正文，正文最多 8 万字。',400)
    const id = crypto.randomUUID()
    await db.prepare('INSERT INTO posts (id,category,date,title,body,revision,created) VALUES (?,?,?,?,?,1,?)')
      .bind(id,p.category,p.date,p.title.trim(),p.body,Date.now()).run()
    return json({id,revision:1},201)
  }
  const id = action.match(/^posts\/([0-9a-f-]{36})$/)?.[1]
  if (!id) return fail('地址无效',404)
  if (method === 'GET') {
    const post = await db.prepare('SELECT * FROM posts WHERE id=?').bind(id).first()
    return post ? json(post) : fail('未找到文章',404)
  }
  if (!['PUT','DELETE'].includes(method)) return fail('不支持该操作',405)
  const p = await request.json().catch(()=>null)
  if (!Number.isInteger(p?.revision)) return fail('请重新加载文章',400)
  if (method === 'PUT' && !validPost(p)) return fail('请检查标题、日期和正文',400)
  const stmt = method === 'PUT' ?
    db.prepare('UPDATE posts SET title=?,body=?,category=?,date=?,revision=revision+1 WHERE id=? AND revision=?')
      .bind(p.title.trim(),p.body,p.category,p.date,id,p.revision) :
    db.prepare('DELETE FROM posts WHERE id=? AND revision=?').bind(id,p.revision)
  if (!(await stmt.run()).meta.changes) return fail('文章已在别处更新或删除。请备份草稿后重新打开。',409)
  return json({id,revision:p.revision+1})
}

export async function onRequest(context) {
  try { return await handle(context) }
  catch { return fail('暂时无法连接数据库，请稍后再试。',503) }
}
