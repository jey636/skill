<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import { data as posts } from './posts.data'

const { site, page, frontmatter, theme } = useData()
const route = useRoute()
const tabs = [
  ['blog', '博客', '/blog/'],
  ['notes', '笔记', '/notes/'],
  ['about', '关于我', '/about']
]
const archive = computed(() => frontmatter.value.archive)
const category = computed(() => archive.value || page.value.relativePath.split('/')[0].replace(/\.md$/, ''))
const entries = computed(() => posts.filter(post => category.value === 'all' || category.value === post.category))
const years = computed(() => [...new Set(entries.value.map(p => p.date.slice(0, 4)))])
const index = computed(() => entries.value.findIndex(p => withBase(p.url) === route.path.replace(/\.html$/, '')))
const current = computed(() => entries.value[index.value])
const next = computed(() => current.value && entries.value[index.value + 1])

</script>

<template>
  <div class="wrap">
    <header>
      <a class="brand" aria-label="返回首页" :href="withBase('/')">
        <img class="avatar" width="37" height="37" :src="withBase('/lighthouse.svg')" alt="">
        {{ site.title }}
      </a>
      <nav aria-label="主导航">
        <a v-for="[key, label, path] in tabs" :key="key" :href="withBase(path)"
           :aria-current="category === key ? 'page' : undefined">{{ label }}</a>
        <div class="tools">
          <button class="icon" aria-label="搜索" title="搜索 (/)" id="search">
            <svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7.6"/><path d="m16 16 5 5"/></svg>
          </button>
          <button class="icon" aria-label="切换明暗主题" title="切换明暗主题" id="mode">
            <svg id="moon" viewBox="0 0 24 24"><path d="M21 13A9.1 9.1 0 0 1 11 3a9.2 9.2 0 1 0 10 10Z"/></svg>
            <svg id="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>
          </button>
        </div>
      </nav>
    </header>

    <main :data-archive="archive">
      <article v-if="page.isNotFound">
        <h1>找不到这一页</h1>
        <a class="text" :href="withBase('/')">← 返回首页</a>
      </article>
      <template v-else-if="archive">
        <h1 class="sr-only">{{ page.title }}</h1>
        <section v-for="year in years" :key="year" class="group">
          <h2 class="year">{{ year }}</h2>
          <ul>
            <li v-for="post in entries.filter(p => p.date.startsWith(year))" :key="post.url">
              <a class="entry" :data-category="post.category" :href="withBase(post.url)">
                <time :datetime="post.date">{{ post.date.slice(5).replace('-', '.') }}</time>
                <span>{{ post.title }}</span>
              </a>
            </li>
          </ul>
        </section>
        <p v-if="!entries.length" class="hint">还没有文章。</p>
      </template>
      <article v-else>
        <div v-if="current" class="meta">
          <time :datetime="current.date">{{ current.date.replaceAll('-', '.') }}</time>
          · {{ category === 'notes' ? '技术笔记' : '博客' }}
        </div>
        <Content class="vp-doc" />
        <div class="neighbors">
          <a :href="withBase('/')">← 返回首页</a>
          <a v-if="next" :href="withBase(next.url)">{{ next.title }} →</a>
        </div>
      </article>
    </main>

    <footer>
      <a href="/admin/" target="_self" aria-label="写作后台">写作</a>
      <span>© 2026 {{ theme.author }}</span>
      <a :href="theme.repository" target="_blank" rel="noopener">GitHub</a>
    </footer>
  </div>
  <dialog id="find" aria-labelledby="findTitle">
    <div class="bar">
      <h2 id="findTitle">搜索</h2>
      <button class="icon" aria-label="关闭搜索" id="close">
        <svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></svg>
      </button>
    </div>
    <input id="query" type="search" placeholder="搜索博客和笔记…" aria-label="输入关键词">
    <div id="hits" aria-live="polite"></div>
  </dialog>
</template>
