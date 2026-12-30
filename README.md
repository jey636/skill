# 岛屿来信

中文个人博客，使用 VitePress 构建。首页合并显示博客和技术笔记，每年一组，按日期从新到旧排列。点左上角站名回到首页，按 `/` 或 `Ctrl/⌘ + K` 搜索。

## 网页写作

打开[写作页](https://dairy-2kk.pages.dev/admin/)，登录后填写标题、正文，选博客或技术笔记。日期默认为设备当天，可修改。点「发布」即可在网站查看。文章保存在 Cloudflare D1，地址为 `/p/文章ID`。更新文章保留原链接。删除操作会删除 D1 中的文章。

草稿只在当前浏览器保存，不会跨设备同步。共享设备请清除草稿再退出。可下载 Markdown 留作备份。既有 Markdown 文章仍在 GitHub，通过写作页底部链接修改。

### 一次性启用直接发布

1. 在 Cloudflare D1 创建数据库，例如 `island-blog`。
2. 在 Workers & Pages 的 `dairy` 项目设置中，选择生产环境。在绑定中添加 D1 数据库，变量名填 `DB`，选择刚创建的库。
3. 在「变量和机密」中添加类型为机密的 `ADMIN_PASSWORD`，使用至少 16 位的独立随机密码。不要把密码写入仓库、文章或聊天。
4. 保存设置并重新部署生产版本。打开 `/admin/` 登录。数据库表会自动建立。改密码后重新部署，旧会话会失效。

没有绑定时，写作页支持本机草稿、预览和 Markdown 导出，可通过 GitHub 发布。不要在预览分支绑定生产库和密码。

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
