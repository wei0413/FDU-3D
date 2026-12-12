# FDU-3D · 复旦大学邯郸校区

**[在线漫游校园](https://wei0413.github.io/FDU-3D/)** · [平面地图](plan.jpg) · [夜景](night.jpg) · [手机预览](mobile.jpg)

从光华楼前的草坪出发，沿着光华大道走到相辉堂。你可以切换鸟瞰和步行视角，也可以点「导览」跟随镜头游览校园。

[![进入复旦大学三维校园](preview.jpg)](https://wei0413.github.io/FDU-3D/)

| 光华楼前草坪 | 相辉堂 |
| --- | --- |
| ![光华楼前草坪](walk.jpg) | ![相辉堂](hall.jpg) |

## 离线体验

双击 `index.html` 即可离线游览，建议使用开启硬件加速、支持 WebGL 2 的 Edge 或 Chrome。网页的模型、地图、样式和 Three.js 已打包到这一个文件里。也可以把它放到静态站点根目录。网页只在用户点击外部链接时跳转到其他网站。

## 游览

- 左键旋转，右键或 Shift 加左键平移，滚轮缩放。触屏支持单指拖动、双指平移和捏合缩放。
- 按 `/` 搜索建筑和景点。试试“光华楼”“相辉堂”或“二教”。点选楼名或建筑，可切换正面、侧面和俯瞰，也可从附近开始走。
- “步行”默认从光华楼前草坪开始。用 WASD、方向键或摇杆移动，按住左 Shift 加速，拖动环顾。Esc 退出。
- “导览”从日月路出发，沿光华大道看双塔，再去相辉堂和老校门附近。可暂停或拖动进度，拖动环顾会自动暂停。
- 点击右上角时刻，调节日照、窗灯与四季树色。点击指北针朝北，房屋按钮恢复初始视角。

## 范围与数据

本项目是独立实现的非官方校园可视化，交互灵感来自 [PKU-3D](https://github.com/sldyns/PKU-3D)。只制作了邯郸校区及部分周边街区，主要表现室外空间。光华楼双塔、相辉堂入口和老校门有专门建模。其余建筑主要按公开轮廓挤出，缺失楼高按楼层或建筑类型估算。外墙、树木、人物、部分地块和远处城市背景为示意。步行有简化的建筑和水面碰撞，导览为预设路线，不提供实地导航或入校指引。

- 建筑、道路、绿地与水面来自 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。`src/campus.json` 是按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供的衍生地理数据库，已随源码公开。地图快照取自 2026-12-12，由 VK Maps 的 Overpass 实例提供。转发网页时请保留地图署名，并随附该数据文件或提供其下载链接。
- 地图使用以光华楼附近为原点的局部米制坐标，x 向东，z 向南。797 个原始建筑轮廓包含楼体分段和周边建筑。合并光华楼子结构后有 792 个建筑轮廓对象。可搜索 273 条记录，含 259 个不同名称。部分楼号加了按位置推断的区域前缀，重名结果的序号仅用于区分搜索项。
- 校园背景和地标资料见[复旦大学邯郸校区介绍](https://fisf.fudan.edu.cn/gov/read-48.html)、[基本建设处校园地图](https://jijian.fudan.edu.cn/c9/cd/c43607a641485/page.htm)及[光华楼正面参考](https://english.shanghai.gov.cn/cmsres/23/2300a9cef85446409f6de41c70446a9b/5326c349e6007aa49063399063f9a28b.jpeg)。参考照片没有嵌入项目。
- [Three.js](https://threejs.org/) 的 MIT 许可保存在网页末尾。

## 构建与测试

使用 Node.js 22.12+，在本目录执行以下命令。

```sh
npm ci
npm run build
npm test
```

构建直接读取已附带的地图数据。测试使用 Playwright Core 和本机 Edge，在桌面与手机视口检查加载、建筑点选、搜索、平面图、漫游、导览进度和夜景，另按每半米一次检查路线是否进入建筑或水面。测试会更新预览截图。

`src/world.js` 生成场景，`src/landmarks.js` 构建地标，`src/light.js` 控制天空和光照，`src/main.js` 负责视角、搜索与操作。界面位于 `src/page.html`、`src/icons.js` 和 `src/style.css`。

### 可选的地图更新

若要重新提取数据，分别把下面三条 Overpass QL 的 JSON 结果保存为项目根目录的 `osm0.json`、`osm1.json`、`osm2.json`。执行 `npm run prepareData`、`npm run build` 和 `npm test`。新快照的建筑和道路可能变化，请核对地标对齐和路线。

```
[out:json];(way[building](31.291,121.491,31.309,121.508);relation[building](31.291,121.491,31.309,121.508););out geom;
[out:json];way[highway](31.291,121.491,31.309,121.508);out geom;
[out:json];(way[leisure](31.291,121.491,31.309,121.508);way[natural=water](31.291,121.491,31.309,121.508);way[landuse=grass](31.291,121.491,31.309,121.508););out geom;
```
