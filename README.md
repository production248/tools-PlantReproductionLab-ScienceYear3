# Plant Reproduction Lab · 植物繁殖实验室

马来西亚三年级科学互动工具。BM 默认，支持简体中文与 British English。保留 Edcloud 官方 Logo、奶油黄页面、朱古力面板、黄色按钮、楷体及已确认的两个 Tab。

## 直接使用

在 Windows 文件夹内**双击根目录 `index.html`，用 Chrome 打开即可**。不需要 npm、Node、Live Server 或终端。请保持 `index.html`、`entry-bootstrap.js`、`dev/`、`js/`、`css/`、`assets/` 和官方 Logo 的相对位置。

也兼容 localhost、127.0.0.1 的 Live Server 预览。声音由第一次操作解锁；页首「声音／Bunyi／Sound」统一控制背景音乐与所有音效，静音立即停止。浏览器或嵌入页面仍可能限制播放权限。

## 根部、剖面和成长衔接修正

地上和地下基于同一原图连接点注册，取消地下固定偏移和独立缩放。局部剖面保留原泥土纹理，使用真实土块 Alpha 限制根部，不出现矩形操作框或穿出底部的根。种植位置按实际主干锚点定位，摆动围绕固定连接点并随实验暂停。

洋葱叶片从鳞茎顶端展开、根从底部长出；马铃薯新块茎从匍匐茎末端逐渐形成。成长保留完整叶片，使用短过渡，移除旧图层。蕹菜幼苗从原 JPG 重提取，恢复完整叶尖和根尖。

透明图继续存于 assets/refined，原始 JPG 与旧 PNG 保留。没有用 mix-blend-mode 或降低整株透明度掩盖白边。实际测试见 [测试报告](docs/TEST-REPORT.md)，画内亮边和缺少中间帧的限制见 [素材审查](docs/ASSET-REVIEW.md)。

## 视觉素材

使用用户提供的 12 张 JPG，制作 **2.5D 分层场景**，没有新增 AI 图片或引入三维框架。

- 从 11 张组合图按对象位置裁切、去底，输出 **55 张透明 PNG**，包括两片剪刀活动分层；温室背景保留 JPG。
- 六种基本实验全部使用提供的植物与成长图片。保留三个主要手动动作、自动演示、暂停/继续、回看、重置及科学反馈；动作内部自动完成取材、开果、修剪、入土等细节。
- 辣椒使用种子、萌发、幼苗、幼株、开花、结果六个阶段。切茎先剪下、修整再种植；虎尾兰保留原叶，并从其基部附近发展幼芽。
- 马铃薯在剖面中显示原块茎、根和新块茎，不把块茎称为根。香蕉吸芽来自母株基部并保留原根；蕨经过简化小植体阶段再形成幼蕨。
- 蕹菜、洋葱、木槿的种子及另一方法采用不同材料与动画。蕹菜带根切茎仍在水杯中观察；木槿种荚打开、播种与切茎生根分别呈现，比较初始画面不再堆放母株和剪刀。
- 使用提供的剪刀、浇水壶、铲、土壤与烧杯；不再在实验中强行组合花盆。工具移动、分层闭合、浇水、土粒、水滴、微小孢子、根部渐显、枝叶展开和柔和完成效果均由时间线驱动。
- 同一时刻只提示一个主要操作目标；三语箭头与高亮随当前状态切换，播放动画时隐藏待操作提示。
- 10 个本地原创合成 WAV：按钮、剪切、挖土、种植、种子、浇水、成长、孢子、成功及轻柔循环音乐。切换实验会停止动作音效，背景音乐使用单一实例。

图片以测量的茎根交界对齐，地上与地下分层显示，保持原比例。中间形态通过遮罩、渐显、交叉渐变和底部定位补足；这不是可自由旋转的网格模型，也不是每片叶子都具备骨骼变形。

## 正式发布与授权

根目录入口仅供本地预览。在公开 HTTP(S) 域名上仍走 Edcloud 授权。正式发布必须执行 `node scripts/package.mjs`，并**只部署 `dist/`**。

打包器把开发入口替换为原 `auth-bootstrap.js`，不复制 `entry-bootstrap.js`、`dev/`、测试、预览服务器或原始组合图。原始 JPG 仍完整保留在项目 `assets/3d-source/`，正式包使用处理后的图片。

原 `auth-bootstrap.js`、`edcloud-tool-auth.js`、`shared-components-loader.js` 未改动。正式工具仍在 Edcloud v1 握手及同源 `/api/auth/me` 验证通过后，才顺序加载教学脚本。Token 不写入 URL、日志或浏览器存储。

提供 `.github/workflows/pages.yml`，按 [GitHub Pages 官方自定义工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) 配置，仅手动触发，上传的也是 `dist/`。本次没有推送或发布网站。GitHub Pages 本身不提供授权 API，实际 Edcloud launcher、API 代理及官方共享组件包仍需团队环境联调。

支持 iframe；宿主需允许全屏及所需的音频权限。例如：

```html
<iframe src="工具入口地址" allow="fullscreen; autoplay" allowfullscreen></iframe>
```

正式 iframe 仍须遵循 Edcloud 的授权协议，不能以本地预览取代。

## 维护文件

| 文件 | 用途 |
|---|---|
| `js/content.js` | 完整三语、教学说明、两种模式与比较数据 |
| `js/assets.js` | 55 张 PNG 的路径、尺寸、茎根锚点、原图及裁切范围 |
| `js/state.js` | 共用时间线、状态、暂停、回看、重置与 RAF 清理 |
| `js/scenes.js` | 2.5D 图片层、工具动作、地下窗口及成长插值 |
| `js/guidance.js` | 单目标箭头、三语提示、高亮与完成状态 |
| `js/audio.js` | 手势解锁、单一背景音乐、动作同步及统一静音 |
| `js/app.js`, `css/styles.css` | 原有 UI、响应式、输入、三语、全屏与弹窗 |
| `entry-bootstrap.js`, `dev/` | `file:///` 与 Live Server 的普通脚本入口 |
| `app.js` | 授权通过后的正式教学脚本加载器 |
| `scripts/package.mjs` | 正式包生成，排除本地入口与源素材 |
| `docs/ASSET-MAP.md` | 素材裁切与定位索引 |
| `docs/TEST-REPORT.md` | 实际测试结果与限制 |
| `assets/CREDITS.md` | 用户素材及原创声音来源 |

保留有意义的验证脚本供维护使用。运行验证需要开发用 Node、Chrome 和 Playwright Core，可用 `PLAYWRIGHT_MODULE`、`CHROME_PATH`、`LIVE_SERVER_MODULE` 指定工具位置；这些都不是网页运行依赖。本次使用的便携工具、参考克隆、临时图像处理脚本及测试截图已按要求清理。

以后更新仍须保持普通脚本加载及相对资源路径，并实际复查 `file:///`。不要把教学内容改成本地 Fetch JSON 或 ES Module 导入。
