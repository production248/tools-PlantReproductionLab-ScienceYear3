# 素材修复与后续出图要求

本轮优先修复原素材，没有生成 AI 图片，也没有替换植物种类。

## 已修复

- assets/refined/plants/chilli、hibiscus、snake-plant、potato、banana、fern、water-spinach、onion 中实际注册的主图，以及 assets/refined/tools 中工具/泥土，统一检查真实 Alpha 与局部白底混色。邻域去污染扩展至 4 像素；浅色辣椒种子只处理最外层，白花、根部和玻璃保留。RGB 修正限制在邻近前景色范围，防止去白时产生黑色杂点。
- assets/refined/plants/water-spinach/seedling-full.png 从用户原始 water-spinach-assets.jpg 重提取完整植株，补回旧 seedling.png 裁掉的右叶尖及根尖。旧裁切仍保留在 assets/plants/water-spinach/seedling.png。
- assets/refined/plants/potato/mature.png 清除了左侧夹带的邻株碎片。保留原成熟植株与地下结构；新块茎使用同一组马铃薯素材局部动画，没有换成其他植物。
- 蕨原叶体保留同尺寸 surface/rhizoids 两层，共用原图坐标。玻璃杯确认原有半透明有效，没有通过删除白色反光来伪造透明。
- 本轮实际加载 55 张主图和 2 张蕨分层图。原始 12 张 JPG、旧 PNG、新提取基准图均保留；哈希、裁切和锚点见 ASSET-MAP.md 与 assets/refined/manifest.json。

## 仍需区分的画内亮色与素材限制

以下不是可通过删白背景完全解决的问题。本轮保留必要组织纹理，没有擅自重新生成或改成其他植物：

| 文件或缺少的帧 | 现有问题/限制 | 进一步出图要求 |
|---|---|---|
| assets/refined/plants/fern/mother.png、frond.png、young.png | 叶片内部的浅色叶脉和部分锯齿亮缘已烘焙在 RGB 内。强行全部删除会破坏细小羽片及叶脉 | 若要求完全消除这种亮缘，应以同一蕨类、柔和漫射光重出：无白色轮廓/背光光晕，保留真实叶脉、完整羽片及自然浅色根部，透明底并留足边距 |
| assets/refined/plants/potato/mature.png | 部分浅绿色叶缘是原画高光，清理 Alpha 白混色后仍会保留，不能把它全部当作背景抹掉 | 若希望更统一柔和的光照，可重出相同马铃薯成熟株，完整叶片，正常地下茎、根及块茎，避免硬白轮廓；不要改成番茄等其他植物 |
| 木槿花苞到开放花的独立中间素材，目前未提供 | 已用现有绿色幼株补足成长，再以短过渡进入开花株；不能仅靠现有完整开花照片生成真正逐瓣开花 | 建议补充 budding.png、half-open.png（建议文件名，当前未创建），保持同机位、比例、光照和茎根锚点，先闭合花苞再半开、开放 |
| 蕨卷叶展开的独立中间素材，目前未提供 | 当前幼蕨图包含卷叶，但缺少同一片叶子连续展开姿态，只能使用现有阶段短过渡 | 如需真实卷叶展开，可补充同株 unfurling 帧或透明 Sprite Sheet，根颈位置固定，完整保留根部和叶尖 |

本轮没有必须为了解决运行或裁切缺失而重新生成的图片；完整蕹菜幼苗已从原图恢复。上述出图建议用于进一步改善画内光照或连续形态，当前不声称已完成真实三维形变或逐瓣/逐片展开。
