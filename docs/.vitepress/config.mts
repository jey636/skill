import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'Skill',
  description: '技术笔记与个人博客，记录学习路线、代码实战与日常折腾。',
  head: [['link', { rel: 'icon', href: '/lighthouse.svg' }]],
  cleanUrls: true,
  appearance: true,
  themeConfig: {
    author: 'acaels',
    repository: 'https://github.com/jey636/skill'
  }
})
