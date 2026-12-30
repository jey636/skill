const $ = id => document.getElementById(id)
const repo = 'https://github.com/jey636/skill'
const md = window.markdownit({ html:false, breaks:true })
const fields = ['category','date','title','body']
let active = '', revision = 0, signedIn = false, preview = false, busy = false
const prefix = 'island.writer:'
function notify(message='', error=false) {
  $('status').textContent=message
  $('status').classList.toggle('error',error)
}
async function api(path,method='GET',data={}) {
  const options = {method,cache:'no-store',signal:AbortSignal.timeout(15000)}
  if (method!=='GET') Object.assign(options,{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  const res = await fetch('/api/'+path,options)
  const json = await res.json()
  if (!res.ok) {
    if (res.status===401 && signedIn) {
      signedIn=false
      $('logout').hidden=true
      $('relogin').hidden=false
    }
    throw Error(json.error)
  }
  return json
}
function today() {
  const now = new Date()
  return new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function values() { return Object.fromEntries(fields.map(k=>[k,$(k).value])) }
function markdown() {
  const p=values()
  return '---\ndate: '+p.date+'\n---\n\n# '+p.title.trim()+'\n\n'+p.body+'\n'
}
function filename() {
  return ($('date').value || today())+'-'+crypto.randomUUID().slice(0,8)+'.md'
}
function saveDraft() {
  try {
    localStorage.setItem(prefix+active,JSON.stringify({...values(),revision}))
    $('draftState').textContent='草稿已保存到本机'
  } catch { $('draftState').textContent='本机保存失败，请及时下载' }
}
function draft(id) {
  try { return JSON.parse(localStorage.getItem(prefix+id)) } catch { return null }
}
function showPreview(on) {
  preview=on
  $('body').hidden=on
  $('body').required=!on
  $('paper').hidden=!on
  $('preview').textContent=on?'继续写':'预览'
  $('paper').innerHTML=on?md.render($('body').value):''
  for (const link of $('paper').querySelectorAll('a')) {link.target='_blank';link.rel='noopener noreferrer'}
}
function setBusy(value) {
  busy=value
  for(const el of document.querySelectorAll('#desk button, #desk input, #desk textarea, #desk select')) el.disabled=value
}
async function openPost(id, restore=true) {
  if (busy) return
  setBusy(true)
  try {
    const post=id?await api('posts/'+id):{category:'blog',date:today(),title:'',body:'',revision:0}
    const local=restore && draft(id)
    active=id
    revision=local ? local.revision : post.revision
    for (const k of fields) $(k).value=(local || post)[k]
    $('pick').value=id
    $('draftState').textContent=local?'已恢复本机草稿':''
    $('remove').hidden=!id
    $('publish').textContent=!signedIn?'转到 GitHub 发布':id?'保存更新':'发布'
    $('fallback').hidden=true
    showPreview(false)
    notify(local && post.revision!==revision?'线上版本已更新，复制或下载草稿后请清除旧草稿再编辑。':'')
  } catch (e) { $('pick').value=active; notify(e.message,true) }
  finally { setBusy(false) }
}
async function list() {
  const posts = signedIn?await api('posts'):[]
  $('pick').replaceChildren(new Option('新文章',''),...posts.map(p=>new Option(p.date+' · '+p.title,p.id)))
}
function login() {
  $('desk').hidden=true
  $('logout').hidden=true
  $('login').hidden=false
  $('password').focus()
}
async function enter(auth, message='') {
  signedIn=auth
  $('login').hidden=true
  $('logout').hidden=!auth
  $('desk').hidden=false
  $('notice').hidden=auth
  $('notice').textContent=message || '本机草稿模式。登录后可直接发布。'
  $('relogin').hidden=auth
  await list()
  await openPost('')
}
$('login').onsubmit=async e=>{
  e.preventDefault()
  $('signin').disabled=true
  try {
    await api('login','POST',{password:$('password').value})
    $('password').value=''
    await enter(true)
  } catch(e) { notify(e.message,true) }
  finally { $('signin').disabled=false }
}
$('logout').onclick=async()=>{
  try {
    await api('logout','POST')
    signedIn=false
    for (const k of fields) $(k).value=''
    showPreview(false)
    login()
    notify('已退出。本机草稿仍保留在此浏览器。')
  } catch(e){notify(e.message,true)}
}
$('offline').onclick=()=>enter(false)
$('relogin').onclick=()=>{notify();login()}
$('pick').onchange=()=>openPost($('pick').value)
$('new').onclick=async()=>{
  if (!active && ($('title').value || $('body').value)) {
    if(!confirm('新建会清空当前本机草稿，确定继续？')) return
    localStorage.removeItem(prefix)
  }
  await openPost('')
  $('title').focus()
}
$('editor').oninput=()=>{saveDraft();notify();$('fallback').hidden=true}
$('preview').onclick=()=>showPreview(!preview)
$('discard').onclick=()=>{
  if(!confirm('清除这篇文章的本机草稿？已发布的内容会保留。'))return
  localStorage.removeItem(prefix+active)
  openPost(active,false)
}
$('remove').onclick=async()=>{
  if(!active || !confirm('确认从网站永久删除这篇文章和对应的本机草稿？'))return
  setBusy(true)
  try {
    await api('posts/'+active,'DELETE',{revision})
    localStorage.removeItem(prefix+active)
    await list()
    setBusy(false)
    await openPost('')
    notify('文章已删除。')
  }catch(e){notify(e.message,true)}
  finally {setBusy(false)}
}
$('download').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([markdown()],{type:'text/markdown;charset=utf-8'}))
  a.download=filename()
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('copy').onclick=async()=>{
  try { await navigator.clipboard.writeText(markdown()); notify('已复制完整 Markdown。') }
  catch { notify('浏览器未允许复制，请下载 Markdown 文件。',true) }
}
$('editor').onsubmit=async e=>{
  e.preventDefault()
  if (busy) return
  const data=values()
  if(!data.title.trim() || !data.body.trim()) return notify('请填写标题和正文。',true)
  if(!signedIn){
    if(active) return notify('请重新登录后再保存修改。',true)
    const params=new URLSearchParams({filename:filename()})
    const text=markdown()
    if(encodeURIComponent(text).length<5000) params.set('value',text)
    $('github').href=repo+'/new/main/docs/'+data.category+'?'+params
    $('fallback').hidden=false
    try { await navigator.clipboard.writeText(text);notify('Markdown 已复制，请点击下方链接在 GitHub 确认。') }
    catch {notify('请先复制 Markdown，再点击下方链接。')}
    $('fallback').scrollIntoView({block:'center'})
    return
  }
  setBusy(true)
  try {
    const result=await api(active?'posts/'+active:'posts',active?'PUT':'POST',{...data,revision})
    localStorage.removeItem(prefix+active)
    active=result.id
    revision=result.revision
    $('remove').hidden=false
    $('publish').textContent='保存更新'
    $('draftState').textContent='已发布'
    notify('已发布到网站。')
    const a=document.createElement('a')
    a.href='/p/'+active
    a.textContent='查看文章 ↗'
    a.target='_blank'
    a.rel='noopener'
    $('status').append(a)
    await list().then(()=>{$('pick').value=active}).catch(()=>{})
  } catch(e) { notify(e.message,true) }
  finally {setBusy(false)}
}
fetch('/search.json').then(r=>r.json()).then(rows=>{
  for (const p of rows) {
    const a = document.createElement('a')
    a.href=repo+'/edit/main/docs'+p.url+'.md'
    a.target='_blank'
    a.rel='noreferrer'
    a.textContent=p.title+' ↗'
    $('files').append(a)
  }
}).catch(()=>{})
api('session').then(s=>{notify();return s.loggedIn?enter(true):login()})
  .catch(()=>enter(false,'当前为本机草稿模式，可通过 GitHub 发布。直接发布需要管理员在 Cloudflare 绑定 DB 并配置 ADMIN_PASSWORD。'))
