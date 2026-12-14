# 无锡市第一中学 · 三维校园

[进入校园](https://louislu010.github.io/wuxi-no1-campus-3d/) · [西校门](https://louislu010.github.io/wuxi-no1-campus-3d/#gate) · [八角红楼](https://louislu010.github.io/wuxi-no1-campus-3d/#heritage)

非官方作品。依据公开资料，以运河东路 98 号本部约 2022 至 2023 年的布局为主进行视觉重建。没有使用学校内部图纸或实地测绘数据。

![校园全景，程序生成的三维模型渲染](public/views/0.webp)

## 游览方式

- 手机单指旋转，双指捏合缩放或拖动平移。底部方格按钮打开全部十个机位。
- 桌面拖动旋转，右键平移，滚轮缩放。方向键旋转，WASD 平移，数字键 0 至 9 切换机位，H 收起界面。
- 选择镜头导览开始约 31 秒的短片，空格暂停或继续，Esc 跳过。光照菜单可切换晴昼、夕照和入夜。
- 无 WebGL 2 的浏览器自动切换到模型的静态图集。所有图片、光照和纹理均与站点一起加载。

## 依据与边界

| 公开资料 | 用途 |
| --- | --- |
| [学校概况](https://yizhong.wxeic.cn/channels/110.html) · [你好一中](https://www.sohu.com/a/322679940_679887) · [高德地图](https://ditu.amap.com/place/B01FE0II4T) | 校史、校址和运河方位 |
| [2023 校园航拍](https://www.sohu.com/a/731789678_121123699) · [2022 反向航拍](https://www.sohu.com/a/612203981_121123699) · [公开校园方位示意](https://www.sohu.com/a/901052947_121123699) | 西门、中心花园、主楼、田径场相对次序及建筑群分布 |
| [西门近景](https://www.sohu.com/a/912435346_121123699) · [主楼图集](https://www.125school.com/xuexiao67/tuji/415.html) · [外景图集](https://www.125school.com/xuexiao67/tuji/410.html) | 五开间门楼、景石、大钟、竖排楼名、运动区和体育馆 |
| [交汇点新闻](https://www.xhby.net/content/s68f1b0cbe4b082ff850fa15b.html) · [读城报道](https://www.sohu.com/a/1017809218_121106832) | 八角红楼沿革、入口、屋顶与水池 |
| [2024 新建教学楼项目](https://ggzyjy.wuxi.gov.cn/doc/2024/01/02/4150193.shtml) | 用于区分建设时序，南侧后续建设未纳入 |

楼高、间距、屋面细部、窗格数量与背立面为目测或补全。树种、城市背景、照明和桥梁为示意。作品没有校方背书，不适用于导航或测量。引用图片和地图仅用于目视参考，仓库不分发原图、地图切片或校徽。场景中的文字使用 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng)（SIL OFL 1.1）生成字图，不附带字体文件。

## 构建

使用 Node.js 24 与 npm。执行 `npm ci`、`npm test`、`npm run dev`。生产构建执行 `npm run build`，输出在 `dist`。本地预览执行 `npm run preview` 并使用终端显示的项目子路径。GitHub Pages 的 Source 设为 GitHub Actions，工作流在推送 main 分支时构建并发布。

使用 Three.js 的 WebGL 2 渲染器。Web Worker 按固定种子生成校园分区几何，主线程按材质和细节级别批量绘制。静态环境遮蔽、日光和夕照可见性存储在同一张光照图中。只在相机或画面改变时请求绘制。

预计算资源已经提交，部署时无需安装离线工具。若更改几何，准备 C++17、OpenMP、Embree 4、Python 3、Pillow 与 NumPy 后运行 `bash tools/bake.sh 3`。如需重新制作纹理，另安装 SciPy，设置环境变量 `MA_SHAN_ZHENG` 指向上述字体文件并执行 `python3 tools/surfaces.py`。
