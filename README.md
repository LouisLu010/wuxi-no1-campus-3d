# 无锡市第一中学 · 三维校园

[进入校园](https://louislu010.github.io/wuxi-no1-campus-3d/) · [西校门](https://louislu010.github.io/wuxi-no1-campus-3d/#gate) · [八角红楼](https://louislu010.github.io/wuxi-no1-campus-3d/#heritage)

非官方作品。依据公开资料，以运河东路 98 号本部约 2022 至 2023 年的布局为主进行视觉重建。没有使用学校内部图纸或实地测绘数据。

![运河东路一侧的西校门，实时三维模型渲染](public/views/1.webp)

## 游览方式

- 默认从西校门外开始。手机单指旋转，双指捏合缩放或拖动平移。点底部「全景」俯瞰校园，方格按钮可打开全部十个机位。
- 桌面拖动旋转，右键平移，滚轮缩放。方向键旋转，WASD 平移，数字键 0 至 9 切换机位，H 收起界面。
- 选择镜头导览开始约 31 秒的短片，空格暂停或继续，Esc 跳过。光照菜单可切换晴昼、夕照和入夜。
- 无 WebGL 2 的浏览器自动切换到模型的静态图集。图集按屏幕方向选择横构图或竖构图，支持切换全部十个机位。图片和纹理随站点托管，不依赖外部图床。

## 依据与边界

| 公开资料 | 用途 |
| --- | --- |
| [学校概况](https://yizhong.wxeic.cn/channels/110.html) · [你好一中](https://www.sohu.com/a/322679940_679887) · [高德地图](https://ditu.amap.com/place/B01FE0II4T) | 校史、校址和运河方位 |
| [2023 校园航拍](https://www.sohu.com/a/731789678_121123699) · [2022 反向航拍](https://www.sohu.com/a/612203981_121123699) · [公开校园方位示意](https://www.sohu.com/a/901052947_121123699) | 西门、中心花园、主楼、田径场相对次序及建筑群分布 |
| [西门近景](https://www.sohu.com/a/912435346_121123699) · [主楼图集](https://www.125school.com/xuexiao67/tuji/415.html) · [外景图集](https://www.125school.com/xuexiao67/tuji/410.html) | 五开间门楼、景石、大钟、竖排楼名、运动区和体育馆 |
| [南京大学艺术学院 · 2023](https://art.nju.edu.cn/6b/8c/c55255a617356/page.htm) · [狄邦教育校园相册](https://www.dipont-edu.org/schools-wuxi-one-high_teachers.php) · [2024 迎新通知](https://www.sohu.com/a/792226783_121123699) | 校门内侧的石材与门头比例、体育馆两侧的开窗与深檐、红楼圆池与湖石 |
| [交汇点新闻](https://www.xhby.net/content/s68f1b0cbe4b082ff850fa15b.html) · [读城报道](https://www.sohu.com/a/1017809218_121106832) | 八角红楼沿革、入口、屋顶与水池 |
| [2024 新建教学楼项目](https://ggzyjy.wuxi.gov.cn/doc/2024/01/02/4150193.shtml) | 用于区分建设时序，南侧后续建设未纳入 |

楼高、间距、屋面细部、窗格数量与背立面为目测或补全。树种、水面船只、城市背景、照明和桥梁为示意。作品没有校方背书，不适用于导航或测量。校园实拍图和地图仅用于目视参考，仓库不分发照片、地图切片或校徽。场景中的文字使用 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng)（SIL OFL 1.1）生成字图，不附带字体文件。

## 建模与渲染

西门不靠贴图替代：砖墩、门洞、钢格栅、压顶、壁灯和两侧矮房有独立的进深。钱伟长楼窗洞、屋脊、檐沟、连廊、门把手、体育馆曲面底板与八角红楼均可绕看。中心花园景石和池中湖石用隐式曲面生成，石洞真实贯通。树冠由带分叉、叶片轮廓的枝簇叠成，日影计算也读取叶片遮罩。

白天、夕照共用一张离线光照图，记录两个太阳方向的可见性与环境遮蔽。窗户按每一面玻璃预计算周边建筑与树木，再根据视角采样并叠加天空、帘幕和夜间窗灯。池塘、运河近景另绘制一次镜像场景，按水面法线和掠射角混合倒影。它们是为实时游览设计的近似，不是实地采集的光照，也不是逐帧路径追踪。

晴昼、夕照天空使用 Greg Zaal、Jarod Guest 的 [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) 和 [Kloppenheim 06 (Pure Sky)](https://polyhaven.com/a/kloppenheim_06_puresky) 上半球，经太阳方位配准和动态范围压缩。[Poly Haven 授权：CC0](https://polyhaven.com/license)。天空并非无锡实拍。其余材质为程序生成，建筑和树木未嵌入校园照片。

## 本地运行

使用 Node.js 24 与 npm。执行 `npm ci`、`npm test`、`npm run dev`。生产构建执行 `npm run build`，输出在 `dist`。本地可执行 `npm run preview` 并访问显示的项目子路径。GitHub Pages 的 Source 设为 GitHub Actions；推送 main 分支时由工作流测试、构建并发布。

Three.js WebGL 2 渲染器只在相机或画面改变时请求绘制。Web Worker 根据固定种子生成各分区的网格并传给主线程。手机竖屏独立构图；进入门洞的镜头保持低位，跨区飞行则先升高再平移。

### 可选：重新生成预计算资源

部署与日常开发直接使用已经提交的资源，不必安装以下工具。

1. **材质与字图**：安装 Python 3、Pillow、NumPy 和 SciPy。将 `MA_SHAN_ZHENG` 设为上述字体路径，`NOTO_CJK` 设为 [Noto Serif CJK Bold](https://github.com/notofonts/noto-cjk) 的多语言 TTC 路径（默认使用系统 Noto 字体）。执行 `python3 tools/surfaces.py`。
2. **天空**：将 [晴昼 HDR](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/kloofendal_48d_partly_cloudy_puresky_4k.hdr) 和 [夕照 HDR](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/kloppenheim_06_puresky_4k.hdr) 以原文件名放入 `.tmp/`，安装支持 WebP 的 ffmpeg，运行 `node tools/sky.mjs`。脚本会先核对文件摘要。
3. **光照、反射**：修改几何、日照方向或枝叶遮罩后，需同步再烘焙。准备 C++17、OpenMP、Embree 4、Python 和 Pillow，运行 `bash tools/bake.sh 3`。如头文件和库位于非默认位置，可设置 `EMBREE_FLAGS`。预览可用等级 1；等级 3 对每个采样点使用 60 条环境遮蔽光线和两个方向各 22 条日影光线，每个反射像素 6 次采样。
4. **静态图集**：修改相机、模型或材质后，安装 Python Playwright 及其 Chromium、支持 WebP 的 ffmpeg。保持 `npm run dev` 运行，在另一终端运行 `python3 tools/gallery.py http://127.0.0.1:5173/wuxi-no1-campus-3d/`（端口以终端实际显示为准）。可通过 `CAMPUS_CHROMIUM` 指定本机 Chromium。脚本调用与网站相同的 WebGL 渲染器，先在 `.tmp/` 中输出十组横、竖屏画面，全部完成后再写入 `public/views/`。最后执行 `npm test && npm run build`。
