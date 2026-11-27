import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Skill',
  description: '技术笔记与个人博客',
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '技术笔记', link: '/notes/' },
      { text: '博客', link: '/blog/' }
    ],

    sidebar: {
      '/notes/': [
        {
          text: '技术笔记',
          collapsed: false,
          items: [
            { text: '目录总览', link: '/notes/' },
            { text: '第一篇笔记', link: '/notes/first-note' }
          ]
        }
      ],
      '/blog/': [
        {
          text: '2026 归档',
          collapsed: false,
          items: [
            { text: '博客总览', link: '/blog/' },
            { text: '第一篇博客', link: '/blog/first-post' }
          ]
        }
      ]
    },

    search: {
      provider: 'local'
    }
  }
})