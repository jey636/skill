import { defineConfig, type DefaultTheme, type UserConfig } from 'vitepress'
import { withSidebar } from 'vitepress-sidebar'

// 1. 原有的 VitePress 基础配置（去掉了手动的 sidebar）
const vitePressOptions: UserConfig<DefaultTheme.Config> = {
  lang: 'zh-CN',
  title: 'Skill',
  description: '技术笔记与个人博客',
  lastUpdated: true,

  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '技术笔记', link: '/notes/' },
      { text: '博客', link: '/blog/' }
    ],

    outline: {
      level: [2, 3],
      label: '页面导航'
    },

    docFooter: {
      prev: '上一页',
      next: '下一页'
    },

    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    },

    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',

    notFound: {
      title: '页面未找到',
      quote: '看起来你访问了一个不存在的页面，可以返回首页继续浏览。',
      linkLabel: '返回首页',
      linkText: '返回首页'
    },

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

    footer: {
      message: '基于 VitePress 构建',
      copyright: 'Copyright © 2026-present acaels'
    }
  }
}


// 2. 自动侧边栏公共规则（移除通用排序，交由各目录单独决定）
const commonSidebarOptions = {
  documentRootPath: '/docs',
  useTitleFromFileHeading: true,
  useTitleFromFrontmatter: true,
  useFolderTitleFromIndexFile: true,
  useFolderLinkFromIndexFile: true,
  includeRootIndexFile: true,
  collapsed: false
}

// 3. 分别为 /notes/ 和 /blog/ 配置独立排序规则
const vitePressSidebarOptions = [
  {
    ...commonSidebarOptions,
    scanStartPath: 'notes',
    resolvePath: '/notes/',
    sortMenusByFrontmatterOrder: true   // 笔记：按 order 升序排列
  },
  {
    ...commonSidebarOptions,
    scanStartPath: 'blog',
    resolvePath: '/blog/',
    includeRootIndexFile: false,        // 博客侧边栏隐藏 index.md，避免总览页混入日期排序
    sortMenusByFrontmatterDate: true,   // 博客：按文章顶部的 date 字段排序
    sortMenusOrderByDescending: true    // 开启倒序（最新文章排在最顶部）
  }
]

export default defineConfig(withSidebar(vitePressOptions, vitePressSidebarOptions))