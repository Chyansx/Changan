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
