# 长安 · 上元夜游

**《王者荣耀》长安城的非官方 3D 复刻**，完全依据官方 CG、原画与世界观背景制作。打开浏览器，从明德门沿朱雀大道进城，穿过宝相天枢下的广场，登上御桥回望上元夜的灯火。

[**下载离线漫游包**](https://github.com/Chyansx/Changan/releases/latest/download/Changan-offline.zip) · [漫游指南与取景记录](GUIDE.md) · [官方资料索引](GUIDE.md#视频取景记录) · [MIT 许可证](LICENSE)

![朱雀大道夜景，宝相天枢、御桥和宫城沿中轴展开](avenue-night.jpg)

## 第一次进城

下载离线包，解压后用支持 **WebGL 2** 的浏览器打开 `长安城-全城漫游.html`。漫游无需联网，也无需安装 Node.js。Windows 双显卡用户还可以双击同目录的 `长安城-独显启动.cmd`，请求 Edge 使用高性能显卡。

1. **看全城**　从鸟瞰画面点「去哪里」→「初游长安」，选择中轴巡览。想自己走时，拖动画面或按移动键就能接管。
2. **逛灯市**　按 `/` 搜索「长乐街南口」，选「沿街前往」，沿路走到灯廊下。选「直接看」可以跳到预设机位。
3. **进楼院**　搜「御座」进太极圣殿，或搜「轮徽」近看征兆阁的机关。点「回原处」可恢复出发时的站位和朝向。

| 长乐街 · 上元灯市 | 西市 · 茶楼与坊车 |
| :---: | :---: |
| ![长乐街南口](changle-cross.jpg) | ![西市夜景](west-night.jpg) |
| **大理寺 · 经纬堂** | **玄都观 · 两仪门** |
| ![经纬堂内景](jingwei.jpg) | ![两仪门桥头](xuandu-liangyi.jpg) |

以上画面均来自项目在浏览器中的实际渲染。目录收录 32 个地表地点和 18 组建筑取景。空心圆表示近景待建，半圆表示部分近景已开放。

| 操作 | 按键 |
| --- | --- |
| 环顾、移动、加速 | 拖动画面、`W A S D`、按住 `Shift` |
| 切换步行与飞行 | `空格`，飞行时用 `E` 升高、`Q` 降低 |
| 搜索地点、返回全城图、隐藏界面 | `/`、`M`、`H` |

遇到卡顿可在「操作与设置」中选择「轻量」。想在转动视角时保持绘制尺寸，可以切换到「固定分辨率」。

## 从官方画面到可步行的街巷

[《万国盛会》](https://pvp.qq.com/ip/animation-detail.html?vid=p3272p1ca3c)里能看到明德门的城墙和朱雀门前的立鼓。[《不夜长安》](https://pvp.qq.com/ip/animation-detail.html?vid=k3220wh1ikh)给出了楼船经过长街时，人在街面和高处看到的不同视角。项目把这些镜头与[官方长安设定](https://pvp.qq.com/ip/region-detail-changan.html)、建筑原画和《荣耀之章·碎月篇》中的室内画面逐一对照，在同一座城里接通街道、桥面、楼梯与厅堂。

官方画面没有展示的建筑背面、街巷间距和部分出入口，由项目根据透视关系和通行空间推定。[布局依据](GUIDE.md#布局依据)和[视频取景记录](GUIDE.md#视频取景记录)列出了相应的镜头、时间点和建模取舍。

## 从源码运行

下载并解压[完整源码](https://github.com/Chyansx/Changan/archive/refs/heads/main.zip)，直接打开 `index.html`。也可以在项目根目录启动本地服务，访问 [http://127.0.0.1:8268/](http://127.0.0.1:8268/)。

```sh
python -m http.server 8268 --bind 127.0.0.1
```

项目用 JavaScript、Three.js 和 WebGL 2 实时绘制建筑与街景。沿街移动时，[场景加载](city-world.js)根据距离和视野调入楼院，[地面检测](city-surface.js)判断落脚面和净空，[导览](city-guide.js)连接地点搜索、取景和步行路线。更多细节见[来源与实现](GUIDE.md#来源与实现)。

修改脚本或样式后，用 Node.js 更新资源版本并生成单文件版。

```sh
node tools/version-assets.cjs
node tools/pack-city.cjs
```

## 许可与署名

项目自有代码按 [MIT 许可证](LICENSE) 开放。Three.js 和 tiny-inflate 各自保留[原许可](vendor/LICENSE)和[版权声明](tools/tiny-inflate/LICENSE)。建筑表面使用的 CC0 材质及作者见[材质清单](vendor/materials.md)。

本项目为非官方爱好者作品，与《王者荣耀》官方无隶属或合作关系。《王者荣耀》的名称、世界观、美术设计、CG 及其他相关权益归各自权利人所有，项目的 MIT 许可不授予这些第三方权利。漫游包不包含官方原画或视频。
