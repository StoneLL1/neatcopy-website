# NeatCopy 官网

这是可直接打开的静态官网。双击 `index.html` 即可浏览，不需要启动本地服务器。

## 目录结构

```text
assets/       图片和 GIF 素材
docs/         教程 Markdown 和浏览器内嵌文档数据
scripts/      文档数据生成脚本
*.html        网站页面
docs.js       教程渲染器
site.css      全站样式
```

## 更新教程

编辑 `docs/使用教程.md` 或 `docs/配置教程.md` 后运行：

```powershell
node scripts/build-docs.js
```

脚本会更新 `docs/content.js`。教程页使用内嵌数据，因此通过资源管理器直接打开时也能正常显示。
