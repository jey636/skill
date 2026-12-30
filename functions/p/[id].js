import MarkdownIt from 'markdown-it'
import { read } from '../../server/db.js'

const md = new MarkdownIt({ html:false, breaks:true })
export async function onRequestGet({env,params,request}) {
  const missing = () => new Response('文章不存在', {status:404,headers:{'Content-Type':'text/plain;charset=UTF-8','Cache-Control':'no-store'}})
  if (!env.DB || !/^[0-9a-f-]{36}$/.test(params.id)) return missing()
  try {
    const [post] = await read(env.DB, 'SELECT * FROM posts WHERE id=?', params.id)
    if (!post) return missing()
    const shell = await env.ASSETS.fetch(new URL('/', request.url))
    const title = md.utils.escapeHtml(post.title)
    const body = `<article>
      <div class="meta"><time datetime="${post.date}">${post.date.replaceAll('-','.')}</time>
      · ${post.category === 'notes' ? '技术笔记' : '博客'}</div>
      <div class="vp-doc"><h1>${title}</h1>${md.render(post.body)}</div>
      <div class="neighbors"><a href="/">← 返回首页</a></div></article>`
    const res = new HTMLRewriter()
      .on('title',{element(el){el.prepend(post.title+' | ')}})
      .on('main',{element(el){el.removeAttribute('data-archive');el.setInnerContent(body,{html:true})}})
      .on(`nav a[href="/${post.category}/"]`,{element(el){el.setAttribute('aria-current','page')}})
      .transform(shell)
    res.headers.set('Cache-Control','no-store')
    res.headers.delete('ETag')
    res.headers.set('Content-Security-Policy',"object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
    return res
  } catch { return new Response('请稍后重试',{status:503}) }
}
