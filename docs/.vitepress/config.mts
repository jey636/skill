import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'Skill',
  description: '技术笔记与个人博客',
  lastUpdated: true, // 开启文章底部的最后更新时间（读取 Git 提交记录）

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

    // 右侧大纲目录（同时显示二级和三级标题）
    outline: {
      level: [2, 3],
      label: '页面导航'
    },

    // 文章底部翻页按钮汉化
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },

    // 最后更新时间文案
    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    },

    // 移动端与暗黑模式提示文案汉化
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',

    // 404 页面汉化
    notFound: {
      title: '页面未找到',
      quote: '看起来你访问了一个不存在的页面，可以返回首页继续浏览。',
      linkLabel: '返回首页',
      linkText: '返回首页'
    },

    // 本地搜索框汉化
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            noResultsText: '无法找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    
    socialLinks: [
      { icon: 'github', link: 'https://github.com/jey636/skill' }
    ],

    // 首页底部页脚
    footer: {
      message: '基于 VitePress 构建',
      copyright: 'Copyright © 2026-present jey636'
    }
  }
})