(() => {
  const $ = id => document.getElementById(id)
  const find = $('find'), hits = $('hits'), input = $('query')
  if (!find) return
  function element(tag, text) {
    const el = document.createElement(tag)
    if (text) el.textContent = text
    return el
  }
  const fetchJSON = async url => {
    const response = await fetch(url, { cache:'no-store' })
    if (!response.ok) throw Error('offline')
    return response.json()
  }
  $('mode').onclick = () => {
    const dark = document.documentElement.classList.toggle('dark')
    try { localStorage.setItem('vitepress-theme-appearance',dark ? 'dark' : 'light') } catch {}
  }
  for (const btn of document.querySelectorAll('button.copy')) {
    btn.title = '复制代码'
    btn.onclick = async () => {
      await navigator.clipboard.writeText(btn.parentNode.querySelector('pre').innerText)
      btn.classList.add('done')
      setTimeout(()=>btn.classList.remove('done'),1500)
    }
  }

  // Static entries are already in the HTML and stay usable if the API is offline.
  const main = document.querySelector('main')
  const category = main.dataset.archive
  const built = [...main.querySelectorAll('a.entry')].map(a => ({
    url:a.getAttribute('href'), date:a.querySelector('time').dateTime,
    title:a.querySelector('span').textContent, category:a.dataset.category
  }))
  const byDate = (a,b) => b.date.localeCompare(a.date)
  function refresh(posts) {
    const rows = [...posts.filter(p => category==='all' || category===p.category), ...built].sort(byDate)
    const years = new Map()
    for (const post of rows) {
      const y = post.date.slice(0,4)
      if (!years.has(y)) {
        const section = element('section')
        section.className = 'group'
        const title = element('h2',y)
        title.className = 'year'
        section.append(title,element('ul'))
        years.set(y,section)
      }
      const li = element('li'), a = element('a')
      a.className = 'entry'
      a.href = post.url || '/p/'+post.id
      const time = element('time',post.date.slice(5).replace('-','.'))
      time.dateTime = post.date
      a.append(time, element('span',post.title))
      li.append(a)
      years.get(y).lastChild.append(li)
    }
    if (years.size) main.replaceChildren(main.querySelector('h1'),...years.values())
  }
  if (category) {
    let last = ''
    const reload = () => fetchJSON('/api/posts').then(posts => {
      const key = JSON.stringify(posts)
      if (key !== last && (last || posts.length)) refresh(posts)
      last = key
    }).catch(()=>{})
    reload()
    addEventListener('pageshow',e=>{ if(e.persisted) reload() })
    document.addEventListener('visibilitychange',()=>{ if (!document.hidden) reload() })
  }
  let index, timeout, seq = 0
  const hint = text => {
    const el = element('p',text)
    el.className = 'hint'
    hits.replaceChildren(el)
  }
  async function search() {
    const q = input.value.trim().toLowerCase(), n = ++seq
    if (!q) return hint('可按标题、正文或日期查找。')
    hint('搜索中…')
    try {
      const [local, online] = await Promise.all([
        index ||= fetchJSON('/search.json'),
        fetchJSON('/api/posts?q='+encodeURIComponent(q)).catch(()=>[])
      ])
      if (n!==seq) return
      const result = [...online,...local.filter(p=>[p.title,p.date,p.text].some(s=>s.toLowerCase().includes(q)))].sort(byDate)
      if (!result.length) return hint('没有找到匹配的内容，试试别的词。')
      hits.replaceChildren(...result.map(p=>{
        const a = element('a')
        a.href = p.url || '/p/'+p.id
        a.append(element('small',(p.category==='notes'?'技术笔记':'博客')+' · '+p.date),document.createTextNode(p.title))
        return a
      }))
    } catch { index = null; hint('暂时无法搜索，请重试。') }
  }
  $('search').onclick = () => {input.value='';find.showModal();input.focus();search()}
  $('close').onclick = () => find.close()
  find.onclick = e => { if(e.target===find || e.target.closest('a')) find.close() }
  input.oninput = () => {++seq;clearTimeout(timeout);timeout=setTimeout(search,170)}
  input.onkeydown = async e => {
    if (e.key === 'Enter' && !e.isComposing) {
      clearTimeout(timeout)
      await search()
      if (find.open) hits.querySelector('a')?.click()
    }
  }
  document.addEventListener('keydown',e=>{
    if (!find.open && !e.isComposing && (e.key==='/' || ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'))) {
      e.preventDefault()
      $('search').click()
    }
  })
})()
