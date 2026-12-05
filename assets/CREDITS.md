# 素材来源

- `../edcloud-app-icon.png`：Edcloud 官方原始 Logo，复制自 https://github.com/production248/tools-SmartGeometryLab-MathYear2/blob/main/edcloud-app-icon.png ，未重绘、改色或裁切。
- `3d-source/` 中的 12 张 JPG：用户为此项目提供的素材，未覆盖原文件，没有新增 AI 图片或从网上下载植物图片。
- `plants/`、`tools/`：根据原图对象边界非等分裁切、边缘连通去底及局部清理，输出共 55 张透明 PNG，含剪刀两片活动层。浅色材料和封闭的白花区域不使用全局白色删除；烧杯另保留半透明玻璃与水。
- `backgrounds/greenhouse.jpg`：来自用户提供的 `plant-lab-background.jpg`，未去底。
- `audio/*.wav`：本次原创程序合成，无第三方采样。包括按钮、剪刀、挖土、种植、种子、浇水、成长、孢子、成功及 16 秒轻柔音乐循环，可随本项目使用。
- Edcloud 配色、字体及 UI 规范：沿用 Smart Geometry Lab 参考项目。原授权及共享加载模块未改动。

上述源素材的原作者/外部分发许可没有额外声明；本记录不把用户提供图片误标成公开 CC0。裁切索引与锚点见 `js/assets.js` 和 `docs/ASSET-MAP.md`。

## 第二轮透明素材

assets/refined 保留同一批用户素材的局部去白、Alpha 边缘去污染版本，以及从原图拆分的蕨原叶体叶面/假根图层；没有生成新 AI 图。未改温室背景及官方 Logo。上一版 PNG 与原始 JPG 仍保留。处理方法、锚点及哈希见 refined/manifest.json 和 docs/ASSET-MAP.md。

## 连通剖面修复

本轮继续使用同一组用户素材，局部去污染并从 water-spinach-assets.jpg 重提取完整幼苗（seedling-full.png）。没有 AI 生成或替换植物。马铃薯新块茎复用既有 tuber 素材做局部动画，原始图片和旧 PNG 保留。
