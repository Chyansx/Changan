# 长安源码目录

[项目首页](../README.md) · [按地点找实拍](../docs/README.md) · [实现细节](../GUIDE.md#来源与实现)

从根目录的 [index.html](../index.html) 打开漫游。页面按标签顺序加载经典脚本，最后由 [view.js](view.js) 接管相机、输入、画质和绘制。界面样式见 [style.css](style.css)。

## 按任务找代码

| 要找的内容 | 入口 |
| --- | --- |
| 全城布局、远近景衔接 | [全城坐标](city/city-plan.js) · [楼院定位](city/city-sites.js) · [按距离载入](city/city-world.js) |
| 地名、搜索与取景 | [地点目录](navigation/city-directory.js) · [搜索界面](navigation/city-guide.js) · [相机](navigation/city-cameras.js) |
| 步行、台阶与室内外通行 | [路网](navigation/city-walk.js) · [楼层与地面](navigation/city-surface.js) · [出入口](navigation/city-access.js) · [沿街导览](navigation/city-street-tour.js) |
| 通用建筑和材质 | [建筑构件](core/architecture.js) · [场景工具](core/scene-kit.js) · [表面材质](core/building-finishes.js) · [水面](core/waterside-materials.js) |
| 本地资源和制作工具 | [Three.js 与预计算数据](../vendor/) · [材质来源](../vendor/materials.md) · [打包与检查](../tools/) |

## 按地点找代码

[city/](city/) 放全城街区、建筑外观和远景。[scenes/](scenes/) 放可以走近查看的楼院、厅堂与园林。[core/](core/) 提供共用构件，[navigation/](navigation/) 处理导览和步行。

| 地点 | 相关目录 |
| --- | --- |
| 中轴与宫城 | [明德门](city/mingde/) · [朱雀大道与楼船](city/avenue/) · [朱雀门与御桥](scenes/gate/) · [重华台](scenes/terrace/) · [太极宫](scenes/taiji/) |
| 长乐坊与曲池坊 | [长乐街](city/changle/) · [长乐水榭](scenes/pavilion/) · [曲池坊](scenes/quchi/) · [四季回廊](scenes/seasons/) |
| 坊市与山林 | [街巷](city/wards/) · [货站、河港与郢酒坊](city/commerce/) · [西市](scenes/west/) · [地下诡市](scenes/guishi/) · [玄都观](scenes/xuandu/) |
| 大理寺 | [外院](scenes/dali/) · [办事大堂](scenes/chongming/) · [经纬堂](scenes/jingwei/) · [案牍库](scenes/archive/) |
| 虞衡司 | [外院与尚方阁](city/yuheng/) · [鸢台](scenes/yuan/) · [征兆阁](scenes/omen/) · [会议厅](scenes/council/) |
| 鸿胪寺 | [楼院与大鼓](city/honglu/) · [演武场](scenes/yanwu/) · [蕃武库](scenes/fanwu/) |

## 修改后检查

在项目根目录运行命令。修改脚本或样式后用 `node tools/version-assets.cjs` 更新资源版本，`node tools/version-assets.cjs --check` 只检查、不写入。

- 检查某一区域可单独运行对应的路线脚本，例如 `node tools/check-guishi-routes.cjs`。
- 需要全城模型时，可用 `node --expose-gc tools/check-world-routes.cjs changle` 检查长乐坊。此工具需要 `@napi-rs/canvas`。
- 生成离线文件用 `node tools/pack-city.cjs`。打包后可用 `node tools/check-guide.cjs --portable` 检查离线导览，需 Playwright 和 Edge。

[工具读取源码的方式](../tools/project-files.cjs)与浏览器共用入口页的脚本清单。新增浏览器脚本时，在 `index.html` 的依赖项之后登记。只供工具读取的脚本可以直接使用相对于项目根目录的路径。
