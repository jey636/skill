# 岛屿来信

中文个人博客，使用 VitePress 构建。首页合并显示博客和技术笔记，每年一组，按日期从新到旧排列。点左上角站名回到首页，按 `/` 或 `Ctrl/⌘ + K` 搜索。

## 直接在 GitHub 发布

1. 登录有仓库写入权限的 GitHub 账号，选择[新建博客](https://github.com/jey636/skill/new/main/docs/blog)或[新建技术笔记](https://github.com/jey636/skill/new/main/docs/notes)。
2. 输入一个新的文件名，例如 `my-first-day.md`，复制下方模板，修改日期、标题和正文。日期格式为 `YYYY-MM-DD`。
3. 点 **Commit changes…**，选择提交到 `main` 并确认。Cloudflare Pages 会自动构建和发布。完成后打开[首页](https://dairy-2kk.pages.dev/)查看。

## 文章模板

保留各目录的 `index.md` 作为归档入口，每篇新文章使用单独的 Markdown 文件。

```md
---
date: 2026-11-28
---

# 第一天

在这里写正文。
```

使用真实的年月日并保留两位月、日。构建时会根据文件路径和日期自动更新首页、分类页和搜索索引。上例的地址为 `/blog/my-first-day`。已发表的文件改名后，旧链接会失效。

## 本地预览和构建

用 Node.js 22 或 24 在项目根目录执行。

```sh
npm ci
npm run docs:dev
```

发布前运行 `npm run docs:build`，再用 `npm run docs:preview` 检查生成的网站。Cloudflare Pages 的构建命令为 `npm run docs:build`，输出目录为 `docs/.vitepress/dist`。

## 修改个人资料

- 站名、署名和仓库链接在 `docs/.vitepress/config.mts`。改站名时同步更新 `docs/index.md` 和 `docs/about.md`。
- 个人简介在 `docs/about.md`。
- 圆形头像和浏览器图标共用 `docs/public/lighthouse.svg`。
- 导航和文章列表在 `docs/.vitepress/theme/Layout.vue`，样式在同目录的 `style.css`。
