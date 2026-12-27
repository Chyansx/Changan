# 建筑表面材质

`material-fields.js` 内含四层 384 × 384 的无缝材质数据。均由 CC0 来源制备。项目没有从游戏中提取贴图。下列文件名按图层顺序列出。

| 用途 | 数据来源 | 制作者 |
| --- | --- | --- |
| 漆木与木作 | [Lacquered Cherry Wood](https://polyhaven.com/a/lacquered_cherry_wood) | Jenelle van Heerden 扫描，Rico Cilliers 处理 |
| 石阶和石座的磨损与孔隙 | [Concrete Floor Worn 02](https://polyhaven.com/a/concrete_floor_worn_02) | Dimitrios Savva |
| 灰墙和粉刷面 | [Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall) | Amal Kumar |
| 铜制构件的金属微表面 | [Metal 048 C](https://ambientcg.com/a/Metal048C) | ambientCG，程序生成 |

来源许可见 [Poly Haven](https://polyhaven.com/license) 与 [ambientCG](https://docs.ambientcg.com/license/)。石材只借用磨损纹理。建筑的底色、石板分缝、漆面图案、金属底色和铜绿由本项目生成。

## 可选的重新制备

浏览器游览无需安装依赖，也不连接素材网站。只有重建数据时才需要 Node.js 与 `sharp`。在一个素材目录中准备以下十二张 1K JPG。

- 对于 `lacquered_cherry_wood`、`concrete_floor_worn_02`、`painted_plaster_wall`，各取 `<名称>_diff_1k.jpg`、`<名称>_rough_1k.jpg` 和 `<名称>_nor_gl_1k.jpg`。
- 从 Metal048C 的 1K-JPG 包中取 `Metal048C_1K-JPG_Color.jpg`、`Metal048C_1K-JPG_Roughness.jpg` 和 `Metal048C_1K-JPG_NormalGL.jpg`。

在项目根目录执行 `node tools/pack-materials.cjs <素材目录>`，会写入同目录下的 `vendor/material-fields.js`。原始贴图不随项目分发。每个像素的 RGBA 通道依次保存相对亮度、粗糙度变化、OpenGL 法线的 X 和 Y 分量，字节值 128 表示无偏移。原图的颜色与绝对粗糙度没有直接套用到建筑上。实际比例和强度见 [building-finishes.js](../src/core/building-finishes.js)。

浏览器将压缩前的 2.25 MiB 字节数据在各区域间复用。当前场景只需一张 WebGL 2 纹理数组，含缩小层约 3 MiB。退出场景时释放对应的 GPU 纹理。以上数字仅为材质数组本身的理论大小。

## 西市的石、木、瓦与织物

`market-fields.js` 单独保存七层 384 × 384 的 CC0 材质数据。用途和作者以 Poly Haven 记录为准。

| 用途 | 来源 | 制作者 |
| --- | --- | --- |
| 街道石板 | [Stone Pavers](https://polyhaven.com/a/stone_pavers) | Amal Kumar |
| 木梁、板面和露出的木胎 | [Dark Wood](https://polyhaven.com/a/dark_wood) | Dimitrios Savva、Dario Barresi、Rico Cilliers |
| 漆面磨蚀 | [Wood Peeling Paint Weathered](https://polyhaven.com/a/wood_peeling_paint_weathered) | Dimitrios Savva、Rob Tuytel |
| 棚布、灯罩和窗纸纤维 | [Rough Linen](https://polyhaven.com/a/rough_linen) | colormass、Rico Cilliers |
| 锦缎与台布 | [Quatrefoil Jacquard Fabric](https://polyhaven.com/a/quatrefoil_jacquard_fabric) | colormass、Rico Cilliers |
| 瓦片色差和旧痕 | [Grey Roof Tiles](https://polyhaven.com/a/grey_roof_tiles) | Rob Tuytel |
| 瓦面雨痕的分布 | [Concrete Moss](https://polyhaven.com/a/concrete_moss) | Rob Tuytel |

重建时准备前五项各自的 `<名称>_diff_1k.jpg`、`<名称>_rough_1k.jpg` 和 `<名称>_nor_gl_1k.jpg`，再加上 `grey_roof_tiles_diff_1k.jpg` 和 `concrete_moss_diff_1k.jpg`，共 17 张 JPG。运行 `node tools/pack-materials.cjs <素材目录> --west` 只写入 `vendor/market-fields.js`。

前五层用 G 保存粗糙度、BA 保存 OpenGL 法线 XY。第一、二层的 R 保存底色的绿色通道，其余三层的 R 保存底色的红色通道。第六层的 RG、BA 分别补足石材和木材底色的红蓝通道。第七层为旧瓦 RGB 和带苔石面的绿色通道。筒瓦和板瓦的搭接轮廓、法线、粗糙度由 [west-roofs.js](../src/scenes/west/west-roofs.js) 另行生成。

页面载入本地脚本，首次进入西市才解码这份约 3.94 MiB 的字节数据并创建纹理数组。含缩小层的数组约占 5.25 MiB。离开时释放 GPU 纹理，解码字节可在下次进入时复用。以上不包含其余纹理、阴影、几何和画面缓冲。

## 典客署鼓皮与铜件

两组底材均由 Rob Tuytel 制作，通过 Poly Haven 以 CC0 发布。[Brown Leather](https://polyhaven.com/a/brown_leather) 提供皮面细纹、粗糙度和法线。[Rusty Metal 02](https://polyhaven.com/a/rusty_metal_02) 只用于估计凹蚀与磨损分布，铜绿、金箔和朱漆的颜色在着色器里分别调配。鼓面图案在本地绘制。

准备 `brown_leather_albedo_1k.jpg`、`brown_leather_rough_1k.jpg`、`brown_leather_nor_gl_1k.jpg`，以及 `rusty_metal_02` 的 `diff`、`rough`、`nor_gl` 三张 1K JPG。运行 `node tools/pack-materials.cjs <素材目录> --court` 可重建 `court-fields.js`。打包方式沿用建筑材质的有符号偏差，按序接入全城近景纹理数组的第八、九层，含缩小层约增加 1.5 MiB 显存。独立西市场景仍只加载原有七层。

改动锦鸡铸件曲面后，运行 `node tools/bake-honglu.cjs` 更新 `honglu-contact.js`。脚本从球面上 160 个方向计算各顶点周边的遮蔽。两侧锦鸡及三级网格共用这份数据。运行 `node tools/bake-honglu.cjs --check` 可核对工作区与当前曲面是否匹配。

## 鸢台的莲瓣与银翎

更改莲瓣、玉芯或近处机关鸢几何后，运行 `node tools/bake-yuan.cjs`，从 160 个方向计算周围构件对各顶点的遮蔽，更新 `vendor/yuan-contact.js`。旋转实例共用每个顶点的一字节数据。`node tools/bake-yuan.cjs --check` 只核对结果。造型和光照调整完成后，运行 `node tools/bake-reflections.cjs --yuan` 单独刷新金莲上方的六面采样，并更新入口中的资源版本号。

## 征兆阁的石屏与铜轮

屋面、厅堂、石屏和机关按构件组离线计算遮蔽。材质在每个实例的每个顶点读取一个字节，重复的斗拱、不同朝向的石肋因此能保留各自的阴影。改动几何、位置、顺序或分组后运行 `node tools/bake-room.cjs omen`，更新 `vendor/omen-contact.js`。加 `--check` 只做复核。这里的遮蔽只涵盖同组构件。跨组投影由天井和高窗两路阴影图补充。

链轮台皮带和磨蚀铜件复用上文的 `court-fields.js`。接缝、压线和针脚沿卷带的弧长排列。轮徽的金叶、回枝与压脊由 [court-casting.js](../src/core/court-casting.js) 沿曲线生成。衬板刻纹采用局部平面坐标，轮边刻度沿圆周分布。细线随像素覆盖范围平滑淡出。栏杆柱头使用带石纹与浅色边缘的玉石材质。

石板磨纹、云纹和长幡图案由程序生成。完成材质与照明调整后运行 `node tools/bake-reflections.cjs --omen`，更新谛听门前和链轮台旁的环境光及资源版本号。另按当前视角绘制前厅石板的反射。

## 会议厅的天灯、窗纱与案灯

天灯与西窗各自投影。窗纸和帘纱透光，实木窗棂投下阴影。按实际灯芯位置在进入时生成一张 144 × 44 × 220 的三维纹理，供书案、座垫和近处木作查询灯色强度与来光方向。垂屏、纸页和后席山水使用本地绘制的 1536 × 1536 纹样图。木地板没有水面反射。

变更模型后运行 `node tools/bake-room.cjs council` 更新 `vendor/council-contact.js`，再运行 `node tools/bake-reflections.cjs --council` 更新台前与西侧书案两处环境光及资源版本号。旧漆和铜件与征兆阁共用材质函数。

## 办事大堂的印砖、蓝晶和水阶

重明鸟的卷眉、厚颊和翼片复用 [court-casting.js](../src/core/court-casting.js)。蓝晶、金口和底座沿同一轮廓转出剖面。幡边的金线按布面弧长排布，铜印在模具边沿和凹槽分别计算磨损。天井投下两路阴影，灯笼与桥栏小灯按实际位置写入 120 × 56 × 208 的光照纹理。

两侧水渠沿反射方向，按踏高、进深和水位估算照进水面的第一级石阶。远处取大堂与门廊的环境样本。正视时近岸压条遮住渠面。倒影无法逐件反映栏杆或门扇，水面没有额外的全场镜像绘制。

改动几何后运行 `node tools/bake-room.cjs chongming` 更新 `vendor/chongming-contact.js`。当前按 23 组烘焙。再运行 `node tools/bake-reflections.cjs --chongming` 更新重明鸟与门廊两组反射及版本号。

## 经纬堂的纸窗、烛案与绣幡

纸窗让两路斜光透入，实体窗棂参与投影。36 处烛焰与其他 24 处灯纸、油盏和瓷灯按实例位置写入一张 144 × 48 × 256 的纹理。发光强度按灯型分开，调整主案前的灯纸尺寸不会改变中廊双灯的亮度。桌椅、柱座、灯脚和卷架的地面阴影另存入 896 × 1600 单通道纹理，进入堂内时生成。

1536 × 1536 纹样图记录垂幡、帘上山水、地毯与三种案卷。案卷调用本机楷体或浏览器衬线字体，不同平台字形可能有差异。改变几何后运行 `node tools/bake-room.cjs jingwei` 更新 17 组构件对应的 `vendor/jingwei-contact.js`，再用 `node tools/bake-reflections.cjs --jingwei` 采集中廊和主案前的光照并刷新版本号。

## 玄都观

玄都观在前四层建筑材质和两层官署材质后接入 `vendor/xuandu-fields.js`。以下四组来自 [Poly Haven 的 CC0 素材](https://polyhaven.com/license)。每组使用 1K JPG 的 diff、rough、nor_gl 三张源图。运行 `node tools/pack-materials.cjs <素材目录> --xuandu`，以建筑材质相同的通道含义打包为四层 384 × 384 数据。

| 用途 | 素材 | 制作者 |
| --- | --- | --- |
| 草坡和路肩 | [Leafy Grass](https://polyhaven.com/a/leafy_grass) | Charlotte Baglioni |
| 土路和砂砾 | [Grass Path 2](https://polyhaven.com/a/grass_path_2) | Rob Tuytel |
| 苔岩和潮湿石壁 | [Mossy Rock](https://polyhaven.com/a/mossy_rock) | Rob Tuytel |
| 松树和老树的树皮 | [Chinese Cedar Bark](https://polyhaven.com/a/chinese_cedar_bark) | Charlotte Baglioni |

铜器分出凸棱、锤痕和积锈，纸窗与屏风分别按绢纸和开缝透光。东池和溪面先采样本地环境，再沿画面深度查询岸景倒影。被挡或在屏幕之外的景物只能近似反射。

书案和柜中的线装书、卷轴与毛笔共用 [xuandu-library.js](../src/scenes/xuandu/xuandu-library.js)。参考[传统装帧实物](https://en.wikipedia.org/wiki/Chinese_bookbinding)中《文澜阁志》的书角和缝线、[毛笔](https://en.wikipedia.org/wiki/Ink_brush)的聚锋与竹管，以及[汝瓷](https://en.wikipedia.org/wiki/Ru_ware)的薄口、开片和釉光。实物照片只用于观察材质与结构。

进入玄都观时，[xuandu-print.js](../src/scenes/xuandu/xuandu-print.js) 在本地绘出书画、题签和印记，用一张 2048 × 2048 的 RG8 纹理存墨和朱砂的覆盖率。纸底、纤维、页边压痕与折缝由纸面材质和模型提供。字形随本机中文字体略有差异。笔洗的水、砚墨、灯油和茶汤分别计算边缘和反光。透水看到的墨迹与器底由视角和水深近似计算。

修改几何后在候选目录依次运行以下命令，完成后一起更新模型、材质、接触阴影、通行数据、环境反光和入口。

1. `node tools/bake-xuandu-paths.cjs` 以每米 16 格投影实体障碍，行程编码保存在 `vendor/xuandu-paths.js`。加 `--check` 可对照现有数据。脚下高度仍取自场景中相同的三角地面、桥面和踏步。
2. `node tools/bake-room.cjs xuandu` 按批次重建 `vendor/xuandu-contact.js`。顶点遮挡索引与材质和变换一同排序，透视相机只在远处省略很小的细节，光影计算保留全量模型。
3. `node tools/bake-reflections.cjs --xuandu` 采集前院、书房、东池和山溪四处环境，刷新资源版本。
4. `node tools/check-xuandu-routes.cjs` 复核路线，`node tools/version-assets.cjs --check` 核对入口。

## 鸿胪寺蕃武库

库厅和领取台共用一套几何与照明。环轨、转柜、烛案、鸟首和案头簿册按组计算接触阴影。地面的反光和柜台的铜饰分别取样于库厅、领取处。1536 × 1536 的纹样图在本地绘制，原画与视频只供对照。

修改几何后，在独立目录运行 `node tools/bake-room.cjs fanwu` 生成 `vendor/fanwu-contact.js`，再用 `node tools/bake-reflections.cjs --fanwu` 更新 `fanwu` 和 `fanwuDesk` 两处反射及资源版本。更新模型、阴影和入口时应一起发布。仅调整机位或步行范围无需重算阴影。

## 鸿胪寺演武场的桩台与楼座

演武场按场地、桩台、楼座、飞阁、街面等 18 组计算接触阴影。三张固定阴影图分别覆盖场地、楼座与中部桩群。阳光沿木栅与看台空隙投到场内。1536 × 1024 的自绘纹样图用于圆台嵌花、鼓面和织锦，模型不加载设定图或视频。

修改几何后，在独立目录运行 `node tools/bake-room.cjs yanwu` 重新生成 `vendor/yanwu-contact.js`，再运行 `node tools/bake-reflections.cjs --yanwu` 采集场中与楼座的反射并刷新版本号。验证后一起更新模型、阴影和入口，避免新模型读取旧顶点索引。

## 地下诡市的木作、石阶与旧铜

`guishi-fields.js` 保存三层 384 × 384 材质，来源均为 [Poly Haven 的 CC0 素材](https://polyhaven.com/license)。诡市沿用基础、官署与西市的材质层，新增三层依次用于木作磨损、砂岩裂隙与金属氧化。色泽、变色范围、纤维、瓷釉开片和刻纹在模型内计算。

| 数据来源 | 制作者 | 用途 |
| --- | --- | --- |
| [Wood Table Worn](https://polyhaven.com/a/wood_table_worn) | Dimitrios Savva 拍摄，Rico Cilliers 处理 | 案面、木梁、踏步与栈板 |
| [Sandstone Cracks](https://polyhaven.com/a/sandstone_cracks) | Rob Tuytel | 石阶、承重柱与围岩 |
| [Rust Coarse 01](https://polyhaven.com/a/rust_coarse_01) | Dimitrios Savva 拍摄，Rico Cilliers 处理 | 旧铜、铁件与锈蚀 |

可选重建使用 `wood_table_worn`、`sandstone_cracks`、`rust_coarse_01` 各自的 `_diff_1k.jpg`、`_rough_1k.jpg` 和 `_nor_gl_1k.jpg`，执行 `node tools/pack-materials.cjs <素材目录> --guishi`。

几何变化后在独立目录依次运行 `node tools/bake-guishi-paths.cjs`、`node tools/bake-room.cjs guishi`、`node tools/bake-reflections.cjs --guishi`。首项按每米 24 格投影栈道与障碍，保存通行范围和地面接触阴影。第二项按各组实物烘焙顶点遮蔽，柜面单独加密以保留杯足、包裹和瓶罐下面的暗面。第三项采集街口和后巷两组环境反光，刷新入口版本。发布时模型、通行数据、阴影、反射与入口要相互匹配。

## 太极宫的绢帘、石阶与鎏金

太极宫复用基础、官署和西市的 CC0 材质层。另由 [taiji-inlay.js](../src/scenes/taiji/taiji-inlay.js) 在本机生成一张 2048 × 2048 的单通道纹样图，记录铺地金线、题字、绢帘下摆及织边。红毯按实际翻过踏步的长度排布，绢帘按经纬密度、视线和翻边计算透光。石阶踏面、立面和鼻口分别受光，镶金沿阶面连续折转。錾金、旧铜、木漆和青玉分开计算粗糙度、氧化与磨损。灯罩、座具、栏板和锤錾工艺参考[故宫藏绢灯](https://www.dpm.org.cn/light/368370.html)、[黑漆描金座具](https://www.dpm.org.cn/collection/gear/230905.html)、[三台](https://www.dpm.org.cn/explore/building/236465.html)和[何家村金银器资料](https://www.eeo.com.cn/2024/0314/644193.shtml)。屋架与屋面比照[唐代佛寺与宫殿](https://www.sohu.com/a/515676665_121124776)和[含元殿复原资料](https://www.sohu.com/a/419447405_501362)。

御座和高屏分开计算接触阴影，保留包角、爪托、木撑和锦垫下面的暗部。曲木扶手沿弯曲方向排木纹，金饰和青玉各自反光。团花、卷叶和描金纹样共用原有单通道图集的空白区域。坐垫由盘边向内收褶，压线和织边共用同一圈圆角轮廓。底布散射窗光，金线保留细亮的反射。

画面中人物遮住了座面和部分靠背。镶嵌、扶手和织物工艺分别参考故宫博物院藏[紫檀木百宝嵌菊花图宝座](https://www.dpm.org.cn/collection/gear/230907.html)、[紫檀木嵌珐琅扶手椅](https://www.dpm.org.cn/collection/gear/232080.html)与[缠枝牡丹金宝地锦](https://www.dpm.org.cn/collection/embroider/234645.html)。纹样为本场景绘制，尺寸和背面做法按可见轮廓推定。

修改几何后依次运行 `node tools/bake-taiji-paths.cjs`、`node tools/bake-room.cjs taiji`、`node tools/bake-reflections.cjs --taiji`。第一步按每米 18 格投影通行范围。第二步按场景分组生成顶点遮蔽。最后一步更新殿中与御座前两个反射样本。仅改变受光或材质时重新采集反射即可。发布前用 `node tools/version-assets.cjs --check` 核对入口。三个固定光源的阴影在场景内计算，石阶与环池使用同一室外光向。水面根据当前视角另绘倒影。上部飞楼用檐下遮光近似远处阴影。

## 近景里的环境反光

`vendor/reflections.js` 保存 55 组从本地模型中取到的光照，其中 32 组供独立场景使用，23 组供全城中的局部近景使用。每组有六面，每面 32 × 32 像素，RGBA 字节数据共 24 KiB，含缩小层约 32 KiB。全城远景不启用这项采样。

准备 Node.js、`playwright` 与支持 WebGL 2 和浮点颜色缓冲的 Edge 后，在项目根目录运行 `node tools/bake-reflections.cjs`。也可用环境变量 `CHANNEL` 指定 Playwright 支持的其他 Chromium 浏览器通道。这个步骤仅供改建场景后重新制备数据，游览时不用运行。脚本在本机逐区创建模型，以黑色环境图隔开上一版数据，读取泛光、景深和显示变换前的线性颜色。每面从 128 × 128 缩小至 32 × 32，以平方根编码保留暗部。

近看漆木和铜饰时，反光方向随视角改变，粗糙面取更模糊的图层，远处逐渐回到各区的天光。朱雀门与重华台随位置过渡。四季回廊用秋分与大暑两份样本按昼夜混合。大理寺外院的夜巡与映心共用一份夜间样本。案牍库取城图状态，水榭和曲池坊各有一份。静态样本不能精确反映每个位置、所有灯态或物体遮挡的变化。西市的晴昼和斜阳共用街道白天的样本，灯市使用夜间样本。西市两道明沟狭窄且低于石沿，水波和视角改变时按反射方向查询街道的六面图，无法映出每块过沟板。办事大堂的水渠用台阶交点和室内样本。玄都观的东池与山溪结合深度和环境样本计算反射。其余水面与镜墙按当前视角另绘反射。
