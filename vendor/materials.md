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

在项目根目录执行 `node tools/pack-materials.cjs <素材目录>`，会写入同目录下的 `vendor/material-fields.js`。原始贴图不随项目分发。每个像素的 RGBA 通道依次保存相对亮度、粗糙度变化、OpenGL 法线的 X 和 Y 分量，字节值 128 表示无偏移。原图的颜色与绝对粗糙度没有直接套用到建筑上。实际比例和强度见 `building-finishes.js`。

浏览器将压缩前的 2.25 MiB 字节数据在各区域间复用。当前场景只需一张 WebGL 2 纹理数组，含缩小层约 3 MiB。退出场景时释放对应的 GPU 纹理。以上数字仅为材质数组本身的理论大小。

## 近景里的环境反光

`vendor/reflections.js` 保存九组从本地模型中取到的光照。每组有六面，每面 32 × 32 像素，RGBA 字节数据共 24 KiB，含缩小层约 32 KiB。每处近景只用一到两组。全城远景不启用这项采样。

准备 Node.js、`playwright` 与支持 WebGL 2 和浮点颜色缓冲的 Edge 后，在项目根目录运行 `node tools/bake-reflections.cjs`。也可用环境变量 `CHANNEL` 指定 Playwright 支持的其他 Chromium 浏览器通道。这个步骤仅供改建场景后重新制备数据，游览时不用运行。脚本在本机逐区创建模型，以黑色环境图隔开上一版数据，读取泛光、景深和显示变换前的线性颜色。每面从 128 × 128 缩小至 32 × 32，以平方根编码保留暗部。

近看漆木和铜饰时，反光方向随视角改变，粗糙面取更模糊的图层，远处逐渐回到各区的天光。朱雀门与重华台随位置过渡。四季回廊用秋分与大暑两份样本按昼夜混合。大理寺外院的夜巡与映心共用一份夜间样本。案牍库取城图状态，水榭和曲池坊各有一份。静态样本不能精确反映每个位置、所有灯态或物体遮挡的变化。水面和镜墙另外按当前视角实时绘制。
