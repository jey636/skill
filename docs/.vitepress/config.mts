import { defineConfig } from 'vitepress'
import { copyFile, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const search = new Map()
export default defineConfig({
  lang: 'zh-CN',
  title: '岛屿来信',
  description: '技术笔记与个人博客，记录学习路线、代码实战与日常折腾。',
  head: [
    ['link', { rel: 'icon', href: '/lighthouse.svg' }],
    ['script', { defer: '', src: '/reader.js' }]
  ],
  mpa: true,
  cleanUrls: true,
  appearance: true,
  themeConfig: {
    author: 'acaels',
    repository: 'https://github.com/jey636/skill'
  },
  async transformHtml(html, _, { page, pageData, siteConfig }) {
    const category = page.split('/')[0]
    if (['notes', 'blog'].includes(category) && !pageData.frontmatter.archive) {
      const text = await readFile(join(siteConfig.srcDir, page), 'utf8')
      search.set(page, {
        category, title: pageData.title,
        url: '/' + page.replace(/\.md$/, ''),
        date: new Date(pageData.frontmatter.date).toISOString().slice(0, 10),
        text: text.replace(/^---[\s\S]*?\n---\s*/, '').trim()
      })
    }
    if (page === '404.md') {
      html = html.replace('<div id="app"></div>', '<div id="app"><main class="wrap"><h1>找不到这一页</h1><a class="text" href="/">← 返回首页</a></main></div>')
    }
    return html.replace(/<link[^>]*href="\/vp-icons\.css"[^>]*>/g, '')
  },
  async buildEnd({ outDir }) {
    await writeFile(join(outDir, 'search.json'), JSON.stringify([...search.values()]))
    await copyFile('node_modules/markdown-it/dist/markdown-it.min.js', join(outDir, 'admin/markdown-it.min.js'))
  }
})
