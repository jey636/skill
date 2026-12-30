---
title: 博客的目录结构
date: 2026-11-27
---

# 博客的目录结构

这个博客用 VitePress 构建。最初规划目录时，把技术笔记放在 `notes/`，把博客文章放在 `blog/`。下面是当时画的目录树。

```text
docs/
├── .vitepress/
│   └── config.mts
├── notes/
│   ├── index.md          # 笔记总览页
│   └── first-note.md     # 第一篇笔记
├── blog/
│   ├── index.md          # 博客总览页
│   └── first-post.md     # 第一篇博客
└── index.md              # 首页（已建好）
```
