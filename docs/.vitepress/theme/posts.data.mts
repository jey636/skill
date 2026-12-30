import { createContentLoader } from 'vitepress'

type Entry = {
  title: string
  date: string
  url: string
  category: 'blog' | 'notes'
  text: string
}
declare const data: Entry[]
export { data }

export default createContentLoader(['blog/**/*.md', 'notes/**/*.md'], {
  includeSrc: true,
  transform(pages): Entry[] {
    return pages.filter(p => !p.frontmatter.archive).map(({ url, frontmatter, src = '' }) => {
      const category: Entry['category'] = url.startsWith('/notes/') ? 'notes' : 'blog'
      const title = frontmatter.title || src.match(/^#\s+(.+)$/m)?.[1] || url
      const raw = frontmatter.date
      const date = raw instanceof Date ? raw.toISOString().slice(0, 10) : String(raw || '')
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date) {
        throw new Error(`${url} 请在文首添加有效的 date，格式为 YYYY-MM-DD`)
      }
      return { title, date, url, category, text: src.replace(/\s+/g, ' ').trim() }
    }).sort((a, b) => b.date.localeCompare(a.date) || a.url.localeCompare(b.url))
  }
})
