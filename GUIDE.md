# 长安 · 上元夜游｜漫游指南与制作记录

[返回项目首页](README.md) · [按地点找图](docs/README.md) · [查找源码](src/README.md) · [取景依据](#布局依据) · [实现细节](#来源与实现) · [历次验证](#本地验证)

下文的本机链接需先启动本地服务。验证数据记录的是各阶段的构建与设备环境。

本机浏览器 3D 建筑样景。可直接双击 index.html，保留与它同级的 `src/` 和 `vendor/` 文件夹即可。也可以在此目录运行 `python -m http.server 8268 --bind 127.0.0.1` 并访问 http://127.0.0.1:8268/ 。需要 WebGL 2。

要单独拷走整座城，在项目根目录运行 `node tools/pack-city.cjs`，然后双击 `长安城-全城漫游.html`。文件从全城鸟瞰开始，包含已接入的近景、街巷、巡览和导航。模型由脚本生成，文件还保留木石纹理、反射与接触阴影等渲染数据。原画、视频、对照照片和叠加工具不随漫游打包。查看站外资料链接需要联网。

**Windows 双显卡用户可双击 [长安城-独显启动.cmd](长安城-独显启动.cmd)**。把它和 `长安城-全城漫游.html` 放在同一文件夹。启动器请求 Windows 版 Edge 使用高性能显卡，第一次打开默认选择「固定分辨率」。在「操作与设置」查看「当前显卡」是否为预期的独立显卡。显卡由系统和浏览器最终决定，浏览器不提供型号时这一行会隐藏。

启动器把专用 Edge 配置放在 `%TEMP%\Changan-Tour-Edge`，和日常浏览器分开，关闭后再开会沿用这里的画质选择。清理临时目录会一起清除这份偏好。独显较耗电，直接打开 HTML 仍然可用。

## 找地点与换取景

在任何场景点右上角「去哪里」，或按 `/` 搜索全城。先选地点，再看该处的建筑和取景。搜索「虞衡司 轮徽」「取号案」「御座」即可直达，方向键选择，回车确认，Esc 收起。切换「直接看」和「沿街前往」时保留搜索条件。手机点「所有地点」返回目录。「初游长安」提供夜游、步行、中轴巡览、推荐画面和最近的位置。

- 点左上角的大字打开当前地点目录。小字路径可回到全城图或上层地点。左箭头返回上一级，例如会议厅回虞衡司，鼓顶立鸟回鸿胪寺。
- 有近景的地点可点「全部取景」。进入近景后，点底部当前景名打开本地列表，也可以用两侧箭头切换。室内下方只显示当前建筑的机位，点击已选中的机位复位。
- 从街上跳去看另一处，点「回原处」会恢复之前的站位、方向和游览方式。在建筑内也可用进入时的快捷键返回。按 M 切到全城图，先前在街上步行时可从原地继续。
- 地名旁的空心圆表示「近景待建」，半圆表示「部分近景」。有步行落点的街区也可能还没有单独的近景。导览、搜索和到达后的底栏会显示标记，可以直接搜这两个进度词。已提供近景的地点仍可能有未开放的建筑。
- 全城图上点金色地名先选建筑和取景，点次级地名直达全景。点「地标」隐藏或恢复地名。太极宫的南桥接北苑西侧，地下诡市的长阶接西市东侧。两处位置都由本项目推定，窄屏另保留快捷入口。
- 在地面取景可用 WASD 原地起步。按空格或点「步行」在步行和飞行间切换，按 E 升高、Q 降低。「沿街前往」沿街巷、桥面和楼梯带路，可暂停或继续，拖动或按移动键即可接管。遇到水面、俯瞰和高处特写时，目录会说明停在哪一层或哪处观景点。到达后点「看取景」可切回原镜头。
- 目录按 15 个地点页组织，包含 32 个地表地点、18 组建筑取景和沿线观景。比如大理寺下设外院、办事大堂、经纬堂和案牍库。18 组建筑共用 17 个实景区域，其中朱雀门与重华台共用宫道。地图不会把每个室内镜头都标成一处地名。
- 可以复制地址栏保存取景，例如 [鼓顶立鸟](index.html#city/honglu/crown)、[会议厅发言台](index.html#council/2)、[御座](index.html#taiji/seat)。旧的 `?room=omen&view=crest` 等入口仍可用。地址保存预设取景，手动移动的距离、朝向和节气只保留在本次游览中。

### 画质与流畅度

点右上角「操作与设置」切换画质。切换时保留视角，允许本地存储的浏览器会记住选择。

| 画质 | 如何选择 |
| --- | --- |
| 清晰优先（直接打开 HTML 时默认） | 适合走街和转头。按每帧耗时调整移动时的采样量，在近景中用前一帧看得见的同一表面稳定细线。 |
| 固定分辨率 | 移动和静止保持同样的绘制尺寸。对全城图和普通外街的清晰度变化敏感时可选。看匾额、屋檐与鼓架也适用，复杂区域可能降帧。 |
| 轻量 | 使用更低的像素预算，移动时直接输出当帧，适合核显和较慢的设备。 |

停下时，如果分辨率需要回升，画面会从最后一帧逐步变清晰。精细近景会分四帧抗锯齿，固定分辨率下也可能看到细线和高光的微小变化。再次拖动可以随时打断。换取景时会丢弃上个机位的过渡画面。

可离线拖动对照重华台的[清晰优先](tools/overlay.html#terrace)和[固定分辨率](tools/overlay.html#terrace-fixed)。两组都来自同一版单文件的真实鼠标拖动，使用相同的静止实拍。

## 同机位叠加

直接打开[叠加工具](tools/overlay.html)或[通过本机服务查看](http://127.0.0.1:8268/tools/overlay.html#jingwei)。可切换[地下诡市街口](tools/overlay.html#guishi)、[玄都观总图](tools/overlay.html#xuandu-plate)、[经纬堂](tools/overlay.html#jingwei)、[鸿胪寺演武场](tools/overlay.html#yanwu)、[蕃武库大厅](tools/overlay.html#fanwu)、[领取处](tools/overlay.html#fanwu-counter)、[办事大堂](tools/overlay.html#chongming)、[征兆阁](tools/overlay.html#omen)、[鸢台](tools/overlay.html#yuan)、[会议厅](tools/overlay.html#council)和[长乐街南口](tools/overlay.html#changle-cross)。另有[西市屋顶初版与新版](tools/overlay.html#west)、[重华台移动与静止](tools/overlay.html#terrace)两组离线实拍。

同机位验收统一用整幅叠加，默认两层各占 50%。拍摄时隐藏界面，保持相同画幅，先核对消失点、近中远三层的轮廓和遮挡，再看纹饰与光色。两层同步缩放、平移，保留真实偏差，不对单层做裁切、拉伸或移位。横拖画面或调滑杆可改变透明度。滚轮或加减键缩放，放大后拖动看局部，点击缩放百分比恢复全图。

实拍取自项目内的照片，改动场景或机位后需重新拍摄对应照片。原画仅在对照工具中从官方图源读取，三维游览保持离线可用。断网时可在「换用本地图片」里指定底图或上图，图片只在本机读取。工具允许同一宽高比的不同分辨率，画幅不一致时会提示重拍。

## 建筑细节

从全城出发，按 1 俯瞰朱雀大道，按 2 看[宫城中轴](docs/screenshots/avenue/axis-detail.jpg)，按 3 去[长乐街](docs/screenshots/changle/street-detail.jpg)看铺面和灯下木作。按 5 开启[沿线巡览](http://127.0.0.1:8268/#tour)，点地名可以直接跳到对应位置。

| 位置 | 浏览器实拍与看点 |
| --- | --- |
| 明德门 | [两翼城墙、匾额与引道](docs/screenshots/avenue/mingde.jpg)，沿引道前行可看见灯楼窗格、檐下支撑和门洞内的灯座 |
| 上元楼船 | [舷灯和重檐实拍](docs/screenshots/avenue/barge.jpg) · [皇家巡游](http://127.0.0.1:8268/#city/barge/prow) · [舷灯重檐](http://127.0.0.1:8268/#city/barge/side) · [绣帷廊窗](http://127.0.0.1:8268/#city/barge/porch) · [卷翎铜翼](http://127.0.0.1:8268/#city/barge/wing) · [街心仰望](http://127.0.0.1:8268/#city/barge/keel) · [船尾回望](http://127.0.0.1:8268/#city/barge/stern) |
| 天枢 | [仰望花冠](docs/screenshots/avenue/tianshu.jpg)，沿线向前绕过广场可看到绸带侧面和两层折瓣 |
| 重华台 | [宫殿立面和台心镶纹](docs/screenshots/terrace/palace-detail.jpg)，按 8 看[双池和御阶全景](docs/screenshots/terrace/terrace-wide.jpg)，再按 4 看[宫门铜饰](docs/screenshots/terrace/palace-door.jpg) |
| 长乐街南口 | [进入上元灯市](http://127.0.0.1:8268/index.html#city/changle/cross) · [斜望实拍](docs/screenshots/changle/changle-cross.jpg) · [云纹馄饨摊](http://127.0.0.1:8268/index.html#city/changle/wonton) · [凌空灯廊](http://127.0.0.1:8268/index.html#city/changle/lantern)。按 H 隐藏界面，按 3 仍回到原来的内街机位 |
| 长乐水榭 | 按 6 进入水榭，按 3 到[廊下](docs/screenshots/pavilion/lacquer.jpg)，沿着廊柱移动，观察漆木上的灯光变化 |

下列分区照片记录不同阶段的制作过程。游览时不加载这些照片。点选、步行和飞行共享同一份场景，程序按距离加载近景和简化远景。

## 西市与坊车站

按 X 或[直接进入西市](http://127.0.0.1:8268/#west)，再按 5 俯瞰。按 F 或点左上方切换晴昼、[斜阳](docs/screenshots/west/west-dusk.jpg)和[灯市](docs/screenshots/west/west-night.jpg)，相机留在原处。再次按 X 可回到进入前的全城机位或巡览进度。

[叠加查看西市屋顶](tools/overlay.html#west)使用两张未经额外调色的浏览器实拍。初版和新版为同一晴昼机位，均为 1344 × 780。原来的 [west-compare.html](west-compare.html) 仍能直接打开。调节透明度可依次看右下角的筒瓦搭接、街边卷檐、市楼木构和远处高架。

| 按键 | 机位与走法 |
| --- | --- |
| 1 | [茶楼](docs/screenshots/west/west.jpg)。按住 W 下 32 级木梯，穿过长街，登 36 级石阶到站台。保持初始朝向，按 D 到坊车旁。夜间可从[茶案](docs/screenshots/west/west-tea-night.jpg)回望灯市 |
| 2 | [街口](docs/screenshots/west/west-street.jpg)。看两排卷檐、木柱、手推车和路边明沟。沿沟上的石板靠近摊位 |
| 3 | [瓷摊](docs/screenshots/west/west-porcelain.jpg)。绕看瓶肩的釉光、山水和缠枝纹饰 |
| 4 | [坊车](docs/screenshots/west/west-tram.jpg)。近看车窗木格、车轮、货箱和布卷 |
| 5 | [俯瞰](docs/screenshots/west/west-aerial.jpg)。拖动绕市楼转动，滚轮变焦，按 WASD 接管飞行。 |

### 西市的取景依据

[长安设定](https://pvp.qq.com/ip/region-detail-changan.html)描述了货物集散、高架运输和沿街明沟。[西市](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690232212191.jpg)原画提供了从茶楼看向市楼和高架的视线，[西市街道](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690232352997.jpg)用于观察绿瓦铺面、红幔、摊位与推车。[坊车](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690237541871.jpg)图展示了车厢和底盘，[坊车站](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690230424601.jpg)图中的车站属于长乐坊，仅参考靠站方式。

| 公开视频与播放器时间 | 取景用途 |
| --- | --- |
| [《怀真》](https://pvp.qq.com/ip/animation-detail.html?vid=q3365zvu403)，04:46 版 00:50–01:02、01:31 和 01:44 附近 | 明沟和摊位的距离、瓷器的排列、银杏、布卷和夜间灯色 |
| [《掠火》](https://pvp.qq.com/ip/animation-detail.html?vid=x3261ie60pz)，04:00 版 00:10、00:17、00:23、00:31 附近 | 货箱木架、罩布和廊道构造 |
| [《擒贼》](https://pvp.qq.com/ip/animation-detail.html?vid=u3254ljg44x)，02:25 版 00:34–00:45 | 夜色下的瓦沟、脊线和屋顶之间的遮挡 |

视频用于观察构造和光线，未确认所有镜头的地理位置。可沿街从朱雀大道走到西市，商街、茶楼、市楼和站台互通。从东侧长阶可下地下诡市。西市坐标、建筑尺度、八间铺面和十处摊位的安排、招牌、钟面、高架走向及远处楼群由本项目推定。坊车静止，未增加行人。远处房屋只供远观。

## 大理寺外院与如镜之墙

按 J 或[从庭外进入](http://127.0.0.1:8268/#dali)。按 F 循环切换晨雾、[夜巡](docs/screenshots/dali/dali-patrol.jpg)和[映心](docs/screenshots/dali/dali-gold.jpg)，机位保持原位。按 K 进入案牍库，按 L 进入办事大堂。在这两处按 J 都能回到外院。再按当前区域的入口键可以回到之前的全城机位或巡览位置。

| 按键 | 机位与走法 |
| --- | --- |
| 1 | [林上](docs/screenshots/dali/dali.jpg)，从树梢绕看外院、镜墙与后方主楼 |
| 2 | [双阙](docs/screenshots/dali/dali-gate.jpg)，按住 W 从旗幡下穿门入院。按左 Shift 加快，A、D 横移 |
| 3 | [庭中](docs/screenshots/dali/dali-mirror.jpg)，沿湿石道登两段各七级的台阶，近看镜中门楼 |
| 4 | [如镜](docs/screenshots/dali/dali-bronze.jpg)，从斜侧看鸟纹铜饰、镶嵌与镜面反光 |
| 5 | [瓦脊](docs/screenshots/dali/dali-roofs.jpg)，绕看主楼的重檐、瓦垄和檐端金饰 |

### 外院的取景依据

[大理寺外院](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690218489930.jpg)与[如镜之墙](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690218905607.jpg)用于核对主楼与前庭的关系。视频按腾讯播放器的片长记录，其他版本的片头可能不同。

| 资料 | 观察到的空间关系 |
| --- | --- |
| [《王者荣耀·荣耀之章碎月篇》第 2 集](https://v.qq.com/x/cover/mzc00200s86alsp/e0047rsynl3.html)，25 分 42 秒版 18:56–18:58 | 林雾中的主楼和两重屋顶 |
| [第 3 集](https://v.qq.com/x/cover/mzc00200s86alsp/u0048bft6vj.html)，21 分 15 秒版 02:32–02:42 | 镜墙前的石道、短阶、金色菱纹和小门 |
| 同集 02:48–02:58 | 夜间低方灯和地面反光，回望可见双阙、后楼、鸟饰立柱、幡旗和栅栏 |

外院尺寸与朝向按画面估计。鸟纹、铜饰和灯具为自行绘制与建模。镜墙和湿地随视角绘制倒影。「映心」是便于观察纹理的静态灯光。外院与案牍库、经纬堂、办事大堂之间已接通，实际通道按可见门洞和地形推定。

## 大理寺办事大堂

按 L 或[从门廊斜望重明鸟](http://127.0.0.1:8268/index.html?room=chongming)。在「去哪里」选大理寺，再点「办事大堂」也可进入。按 J 去外院，K 到案牍库，I 到经纬堂。各处可以沿路步行，按当前区域的入口键回到切入前的位置。

| 按键 | 机位与走法 |
| --- | --- |
| 1 | [门廊](docs/screenshots/chongming/chongming.jpg)，从幡下看两扇镂空金属门、链悬曲梁与后阁 |
| 2 | [水阶](docs/screenshots/chongming/chongming-steps.jpg)，按 W 沿红毯过桥，登台后可从两侧绕到翼背 |
| 3 | [重明鸟](docs/screenshots/chongming/chongming-bird.jpg)，从卷眉下看镂空、铜包蓝晶和层叠的翼甲 |
| 4 | [印柱](docs/screenshots/chongming/chongming-seals.jpg)，朝前走近铜印，从四面看错落的印砖和石座波纹 |
| 5 | [俯瞰](docs/screenshots/chongming/chongming-above.jpg)，拖动绕台，滚轮改变距离 |

### 办事大堂的取景依据

[长安设定](https://pvp.qq.com/ip/region-detail-changan.html)写明重明鸟伏在堂中。[办事大堂原画](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690219213749.jpg)用于确定门廊的斜视方向，按悬梁两端、门扇弧口、双印柱、中央台沿和后阁屋面复核透视。第 1 机位的对照画幅为 2068 × 1060。中央石桥跨过水渠，两侧的长阶从台上回到水边。门廊望去，近岸挡住了大部分渠面，走到岸边低头能看到波纹。

《荣耀之章·碎月篇》中已核对的镜头可辨外院、镜墙与案牍库，未能确认大堂背面和三处之间的通道。鸟背与眼座的连接、回望门廊、后阁内面、天井上口、下阶水位和绝对尺寸均按结构推定。印纹、织幡和石面暗花为程序绘制。大堂未加入人群和飞鸟。

## 鸿胪寺演武场

在「去哪里」选鸿胪寺，点「演武场」或按 U [从楼座看演武场](http://127.0.0.1:8268/index.html?room=yanwu)。再次按 U 返回来处。鸿胪寺页列出典客署、海日鸿胪鼓、演武场与蕃武库。鼓顶立鸟、典客署取号案和东西副鼓都可单独点选。

| 按键 | 浏览器实拍 | 观察与移动 |
| --- | --- | --- |
| 1 | [楼座](docs/screenshots/yanwu/yanwu.jpg) | 透过三幅卷帘看飞阁、桩台、钟楼与东街 |
| 2 | [西阶](docs/screenshots/yanwu/yanwu-steps.jpg) | 按住 W 上阶，向左绕过鼓架再向右上圆台 |
| 3 | [圆台](docs/screenshots/yanwu/yanwu-dais.jpg) | 沿廊走到北端，可经石阶下到场内 |
| 4 | [飞阁](docs/screenshots/yanwu/yanwu-booth.jpg) | 近看双鼓、垂铃、黄帘及檐下铜号 |
| 5 | [俯瞰](docs/screenshots/yanwu/yanwu-above.jpg) | 拖动绕场，滚轮变焦，按 WASD 接管飞行 |
| F | [乐架](docs/screenshots/yanwu/yanwu-gongs.jpg) | 从楼座近看锣架和窗棂 |
| G | [金幢](docs/screenshots/yanwu/yanwu-standards.jpg) | 沿东街门上方的通道走到两端石阶 |
| R | [桩下](docs/screenshots/yanwu/yanwu-posts.jpg) | 绕过八角台，沿场地走向四段石阶 |

[全幅叠加](tools/overlay.html#yanwu)用第 1 机位的 2068 × 1060 实拍对照[演武场设定图](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690224644435.jpg)。[长安设定](https://pvp.qq.com/ip/region-detail-changan.html)提到演武场比邻街道，年度演武时清场并半开放。这里采用清场后的静态布置，未加入观众。[视频](https://pvp.qq.com/ip/animation-detail.html?vid=y3251z5ml9w)约 25 秒可看阶道和桩群，43 秒可看飞阁。视频与设定图的塔顶和遮挡关系有差异。背街、楼后、各层高度和通行线路按现有视角推定。

## 太极宫与太极圣殿

在全城按 **P**，或在「去哪里」搜索「太极宫」后点「进入」。殿内、两侧廊道、台阶、圆庭和桥面可以连续步行。按住左 Shift 加速，拖动环顾。再次按 P 回到原来的全城位置。也可直接打开[殿中](index.html?room=taiji)、[御座](index.html?room=taiji&view=seat)或[圆庭](index.html?room=taiji&view=court)。单文件的网址末尾可添加同样的查询参数。

| 按键 | 取景 | 可以看到什么 |
| --- | --- | --- |
| 1 | [殿中](docs/screenshots/taiji/taiji-hall.jpg) | 西窗斜光落在红毯上。沿毯登上三段石阶，穿过青玉翼屏到御座前 |
| 2 | 丹陛 | 从阶侧看毯边翻折、石栏与翼屏的衔接 |
| 3 | [御座](docs/screenshots/taiji/taiji-seat.jpg) | 近看天井下的御座、錾金花叶、嵌玉、曲木扶手和团花锦垫 |
| 4 | 回望 | 向前下阶，沿中轴穿过两对绢帘到殿前露台 |
| 5 | [阶顶](docs/screenshots/taiji/taiji-stairhead.jpg) | 在高处俯看外阶、环池和南桥，WASD 移动机位 |
| F | 东廊 | 从两扇门之间穿出，到廊外看城景 |
| G | [圆庭](docs/screenshots/taiji/taiji-court.jpg) | 向前登长阶回殿，转身过桥可到南端朱门 |
| R | 宫阙 | 高处斜看重檐、飞廊与承托，WASD 移动机位 |

空间依据来自《王者荣耀·荣耀之章碎月篇》。[第一集](https://v.qq.com/x/cover/mzc00200s86alsp/a0047tbsjbs.html)约 898.8 秒标出「太极宫」，916.4 秒出现「太极圣殿」。取第 898.8、907、919.6、921.2、926、942 秒核对外阶正反两向、门廊和绢帘。[第二集](https://v.qq.com/x/cover/mzc00200s86alsp/e0047rsynl3.html)取第 136 秒核对上部楼阁，第 144、157.4、164、297.2、298.92、304.08、328.16 秒核对柱距、三段丹陛、翼屏、御座和反向视线。对照保留完整画幅与黑边，三维取景和画面等大，默认各占 50%。片中人物、画面与对白没有放入漫游。

两集远近景的殿前下部形制不同。可步行的庭院依据第一集，远处上层楼阁参考第二集。题匾、被遮挡的纹样、桥南朱门、楼阁背面和云下街坊均有推定。飞楼与远景街坊只供远看，沿南桥可走出朱门。[官方长安资料页](https://pvp.qq.com/ip/region-detail-changan.html)另列大明宫。现有资料不足以确定两宫的相对位置，项目把太极宫接在北苑西侧，原有宫城中轴与重华台入口保持不变。

## 地下诡市

在全城按 **N**，或在「去哪里」搜索「诡市」并点「进入」。从街口沿鱼铺右侧向里走，可以到后巷。顺木梯上茶市，经过茶肆向右，下八级短阶，穿过小门可从石阶回到伞下。去码头则在街口的炉前左转，沿木栈道走。再次按 N 返回。地表位置与步行状态会保留。

| 按键 | 浏览器实拍 | 取景与走法 |
| --- | --- | --- |
| 1 | [街口](docs/screenshots/guishi/guishi.jpg) | 近处是栏杆与兽炉，鱼铺上方有莲灯，右手石阶通旅店 |
| 2 | [莲灯](docs/screenshots/guishi/guishi-lamp.jpg) | 拖动绕看瓷瓣、铜轮与关节，W / S 推近或拉远 |
| 3 | [兽炉](docs/screenshots/guishi/guishi-kiln.jpg) | 在炉下看炉膛，向左接木栈道 |
| 4 | [后巷](docs/screenshots/guishi/guishi-alley.jpg) | W 入巷，沿木梯登上茶市。地面两侧有古玩、布匹、茶水与香料摊 |
| 5 | [茶市](docs/screenshots/guishi/guishi-court.jpg) | 俯看两组台阶、茶肆与布篷，可在高处小幅移动 |
| F | [悬车](docs/screenshots/guishi/guishi-tram.jpg) | 高处观察车厢、吊架与后方廊屋，可小幅移动 |
| G | [绞盘](docs/screenshots/guishi/guishi-gear.jpg) | 走近滑轮、传动索和灯铺，向后走到脚夫的独轮车 |
| R | [飞舟](docs/screenshots/guishi/guishi-ship.jpg) | 从栈道看吊篮、绞车和飞舟，沿护栏返回绞盘 |

可直达[街口](index.html?room=guishi)、[后巷](index.html?room=guishi&view=alley)或[绞盘](index.html?room=guishi&view=gear)。使用单文件时，可在文件网址末尾添加相同的查询参数。

[街口整幅叠加](tools/overlay.html#guishi)以[地下诡市设定图](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20250326/17429619838424.jpg)的 2068 × 1060 画幅核对街巷消失方向、鱼铺门头、油罐、天桥、炉台与右侧阶梯。[腾讯视频 e3085984se7](https://v.qq.com/x/page/e3085984se7.html)约 11.4、11.6、11.8、12.0 和 12.21 秒分别用于核对悬车、后巷、飞舟、茶市和绞盘。核对时保留完整视频画面与黑边。资料没有给出各镜头间的连续测绘关系，所以地表入口设在西市东侧，位置为项目推定。各段距离、高差、铺面背侧、转角和上层廊屋是建模推定。场景不设人物，左侧铜轮采用瓷瓣莲灯，舟车和机关为静态陈设。

## 玄都观与两仪门

在全城搜索「玄都观」，点「进入」，或按 **T** 进山门。再次按 T 返回先前的全城位置。观内七个地面机位相通，WASD 行走，拖动环顾，按住左 Shift 加速。站在山门向里看，绕过炉台穿殿，出殿左转上瀑布旁的长阶。阶顶往左走到居所，往右沿山溪过桥到两仪门。

| 按键 | 机位 | 现场 |
| --- | --- | --- |
| 1 | [山门](docs/screenshots/xuandu/xuandu.jpg) | 从弧形门洞看炉台和鹤鸣殿 |
| 2 | [鹤鸣殿](docs/screenshots/xuandu/xuandu-hall.jpg) | 近看铜炉、檐下木构和通往东廊的台阶 |
| 3 | [居所](docs/screenshots/xuandu/xuandu-home.jpg) | 左侧书房、右侧茶席，正中从廊下入内 |
| 4 | [书案](docs/screenshots/xuandu/xuandu-study.jpg) | 笔洗、卷册和折屏，向左移再转向台阶可上书房地台 |
| 5 | [俯瞰](docs/screenshots/xuandu/xuandu-above.jpg) | 拖动绕看两层院落与山水，W / S 远近 |
| F | [侧门](docs/screenshots/xuandu/xuandu-west.jpg) | 从西侧进院，绕向长阶和石桥 |
| G | [观瀑](docs/screenshots/xuandu/xuandu-falls.jpg) | 看水口、湿石和长阶侧墙 |
| R | [两仪门](docs/screenshots/xuandu/xuandu-liangyi.jpg) | 过木桥，沿花坡走到石壁下 |

可直接打开[山门](index.html?room=xuandu)、[书案](index.html?room=xuandu&view=study)和[两仪门桥头](index.html?room=xuandu&view=liangyi)。这些入口也适用于单文件版。

按 4 到[案前](docs/screenshots/xuandu/xuandu-table.jpg)，靠近左侧的[青瓷笔洗](docs/screenshots/xuandu/xuandu-wash.jpg)，转动视角能看见水中沉墨和窗光。顺着桌沿往右看，线装书上有凹下去的穿线孔，摊开的[诗画册](docs/screenshots/xuandu/xuandu-verse.jpg)从右向左读。王维《山居秋暝》、松舟图、题签与手卷文字是为这间书房所作的陈设选择。影片没有给出书页内容。

[玄都观总图叠加](tools/overlay.html#xuandu-plate)把中性光下的三维正投影同[总图及四张建筑分图](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20230117/16739381063537.jpg)按原尺寸 2068 × 1060 对照。图中央是轴测总图，四周分别为居所、鹤鸣殿、侧门和山门。漫游内的俯瞰使用透视相机。查阅[后山设定](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20230117/16739381389199.jpg)和[《怀真》](https://pvp.qq.com/ip/animation-detail.html?vid=q3365zvu403)时，以第 3、115.7、230 秒对照木桥、石阶与山壁，以第 24、31.5、35.5 秒对照书案、月窗和室内进深。核对时保留视频全幅和黑边，取景差异保留在叠图中。观内采用静态月夜，展示平静的两仪门。

[官方文字](https://pvp.qq.com/web201706/newsdetail.shtml?tid=582682)明确写有「玄都观坐落在长安崇业坊一角」。[长安资料页](https://pvp.qq.com/ip/region-detail-changan.html)将玄都观和两仪门与曲池坊的资料归在一组。沿用全城既有的崇业坊位置。总图没有给出坐标、尺寸和完整背面，建筑间距、山路高差、东侧茶席、次要房屋与外圈山林为建模推定。原画和影片均未放入漫游。

## 鸿胪寺蕃武库

在「去哪里」选鸿胪寺，再点「蕃武库」，或在全城直接按 B [进入库厅](http://127.0.0.1:8268/index.html?room=fanwu)。按 U 可切回演武场。在蕃武库按 B 回到入内前的全城机位。大厅和[领取处](http://127.0.0.1:8268/index.html?room=fanwu&view=counter)在同一层，可以从西边的兵架穿过两排展柜，绕过环轨下方的库台，沿东侧通道走到领取台。

| 按键 | 浏览器实拍 | 观察与移动 |
| --- | --- | --- |
| 1 | [库厅](docs/screenshots/fanwu/fanwu.jpg) | 从库门看天井、环轨和悬臂 |
| 2 | [领取处](docs/screenshots/fanwu/fanwu-counter.jpg) | 斜看鸟首、拉环和柜后透光窗 |
| 3 | [鸟首](docs/screenshots/fanwu/fanwu-bird.jpg) | 近看木雕、铜包边和齿轮 |
| 4 | [簿册](docs/screenshots/fanwu/fanwu-ledger.jpg) | 低头看出入簿、凭条和印章 |
| 5 | [俯瞰](docs/screenshots/fanwu/fanwu-above.jpg) | 在高处看库台与两侧通道，移动限于取景范围 |
| F | [悬臂](docs/screenshots/fanwu/fanwu-arm.jpg) | 仰望转轴、伸臂与扇骨 |
| G | [烛案](docs/screenshots/fanwu/fanwu-candles.jpg) | 绕到层架旁观察蜡烛与铜饰 |
| R | [兵架](docs/screenshots/fanwu/fanwu-rack.jpg) | 从西侧看兵架、红缨与背后的格墙 |

[官方设定](https://pvp.qq.com/ip/region-detail-changan.html)将领取台放在蕃武库大厅内。用[大厅原画](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690224908498.jpg)和[领取台原画](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690225407087.jpg)分别做[库厅叠加](tools/overlay.html#fanwu)和[领取处叠加](tools/overlay.html#fanwu-counter)，两组均为 2068 × 1060 全幅实拍。[视频](https://pvp.qq.com/ip/animation-detail.html?vid=y3251z5ml9w)第 37、40 秒可辨台面外沿、五只拉环、侧架和后窗，取景复核保留视频两侧黑边。图中没有完整平面，库厅尺度、柜台朝向与间距、库台背面和回路为推定。卷册和印记自行绘制。场内未加人物或活动机关。

## 大理寺经纬堂

按 I 或[从梁下俯瞰经纬堂](http://127.0.0.1:8268/index.html?room=jingwei)。「去哪里」的大理寺页可直接点选「经纬堂」。按 I 回到入内前的取景点。

| 按键 | 机位与走法 |
| --- | --- |
| 1 | [俯瞰](docs/screenshots/jingwei/jingwei.jpg)，看两列对案、折栏、阶席与主案的关系 |
| 2 | [中廊](docs/screenshots/jingwei/jingwei-aisle.jpg)，按住 W 穿过两盏落地灯，走到主案前，沿栏杆开口可以上两侧的席面 |
| 3 | [烛案](docs/screenshots/jingwei/jingwei-ink.jpg)，近看烛盘、笔山、砚池、折页和朱印 |
| 4 | [卷架](docs/screenshots/jingwei/jingwei-shelf.jpg)，从西窗旁看束带和卷口，回头能看到壁柜上的铜环 |
| 5 | [主案](docs/screenshots/jingwei/jingwei-screen.jpg)，看双羽屏、两侧方灯与斜阶，登台后可绕到案后 |
| F | [柱灯](docs/screenshots/jingwei/jingwei-pendant.jpg)，从挑臂和吊环旁看垂幡的金线与流苏 |

### 经纬堂的取景依据

[长安设定](https://pvp.qq.com/ip/region-detail-changan.html)写明这里没有机关，录事亲手书写、整理案卷。[经纬堂设定图](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690219833839.jpg)是第 1 机位的取景依据。以 2068 × 1060 原画叠加浏览器实拍，先校准沿廊方向、四根主柱和十八处烛尖，再核对横枋遮窗、曲屏与两盏方灯的前后关系。按原画手工标注与火焰几何顶点投影计算，这十八处烛尖的偏差中位数约 4.5 像素。它们参与了机位拟合，只能说明这些点的对齐情况。

堂内设十组对案、四张侧案、一张主案和六架卷宗。被人物遮挡的椅背、画幅外的一组对案、门扇、顶棚、背屏反面和尺寸按空间关系推定。案卷文字、印纹、绣幡和山水为本项目编写绘制。没有加入人物。已核对的《荣耀之章·碎月篇》镜头未能确认这里与其他堂室之间的通道。

## 大理寺案牍库

按 K 或在「去哪里」选「大理寺」下的「案牍库」，也可[直接进入](http://127.0.0.1:8268/#archive)。按 F 或点左上角按钮切换[字阵](docs/screenshots/archive/archive-grid.jpg)、[城图](docs/screenshots/archive/archive-plan.jpg)和[诗光](docs/screenshots/archive/archive-poem.jpg)，视点留在原处。按 K 返回之前的全城机位或巡览位置。

| 按键 | 浏览器实拍 | 看点与走法 |
| --- | --- | --- |
| 1 | [圆台](docs/screenshots/archive/archive.jpg) | 向前走到[八角门印](docs/screenshots/archive/archive-seal.jpg)前，向左或右横移到一侧台阶，再向前登上北面平台 |
| 2 | [长阶](docs/screenshots/archive/archive-stairs.jpg) | 按住 W 从东侧藏架旁下楼，经过圆台，登到西侧回廊。站在楼上可绕南侧走到另一边 |
| 3 | [残卷](docs/screenshots/archive/archive-scroll.jpg) | 近看青釉瓶、梅枝、线装簿、铜扇、残卷和画轴。A、D 横移，滚轮变焦 |
| 4 | [城图](docs/screenshots/archive/archive-plan.jpg) | 按 W 靠近北墙，按 F 返回字阵或查看金色诗文 |
| 5 | [俯瞰](docs/screenshots/archive/archive-floor.jpg) | 从北墙上方回望陈列案、台面嵌金和两座长阶。拖动绕看或用滚轮变焦 |

### 案牍库的取景依据

[长安设定](https://pvp.qq.com/ip/region-detail-changan.html)把案牍库放在大理寺深处。[案牍库原画](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690219568667.jpg)展示了圆台下方的深井、环形藏架、多股螺旋字柱、挑廊、高处采光与竖向字墙。[《擒贼》](https://pvp.qq.com/ip/animation-detail.html?vid=u3254ljg44x)开头的装订卷册和木构内景用于对照材质。

[《王者荣耀·荣耀之章碎月篇》第 2 集](https://v.qq.com/x/cover/mzc00200s86alsp/e0047rsynl3.html)中，25 分 42 秒版本能从两个方向确认室内轴线。若播放器为 25 分 34 秒版本，部分镜头约早 8 秒。

| 时间 | 取景依据 |
| --- | --- |
| 16:42–16:47 | 环形外廊、旋转排列的字块、向圆台下降的楼梯 |
| 16:59–17:04 | 从门前平台看两侧长阶、暗色抛光地面、外围矮匣和对面陈列案。案上有花枝、圆形陈列物和青色碎光 |
| 17:22–17:36 | 从案前向另一端看，双梯在门前合流，门心有多层金属圈 |
| 17:39–17:53 | 独立字砖、诗句、立体城图和发光地名 |
| 18:04–18:07、19:12–19:19 | 台缘嵌叶纹、案旁灯光及藏架的相对位置 |
| 20:04–20:42 | 金色竖排诗文和光束 |

本地以门印为北、案为南，水平距离、高度、墙面分格和立柱间距按画面估计。北墙用 24 列、30 行字砖，题字取自李白、杜甫的古诗。城图复用全城建筑生成函数的屋顶落点和七个地标坐标，重画了横渠、御桥与宫城台面，小院大小与浮雕高度为示意。案上画卷、门印、铜饰和地面花纹为自行绘制和建模。三种墙面状态可切换，碎光没有逐帧动画。外院与库房间的距离及方位按项目地形推定。在库内可按 J 回到外院。

## 虞衡司鸢台

按 Y 或[直接进入天井](http://127.0.0.1:8268/index.html?room=yuan)。也可以先到[鸢台外面](http://127.0.0.1:8268/index.html#city/yuan)，从「全部取景」的鸢台外檐选「机关开合口」，再点鸢台标题进入天井。按 Y 回到原来的站位。按 H 收起界面。

| 按键 | 浏览器实拍 | 看点与走法 |
| --- | --- | --- |
| 1 | [天井](docs/screenshots/yuan/yuan.jpg) | 从莲座间仰望机关鸢。用 A、D 沿外圈绕行，朝两排垂索之间的空隙走近主莲 |
| 2 | [金莲](docs/screenshots/yuan/yuan-lotus.jpg) | 拖动绕看镂空花瓣的内刻花、银托、螺旋包镶的玉芯和底下的转台 |
| 3 | [机关鸢](docs/screenshots/yuan/yuan-kite.jpg) | 从翼根绕到翎片背面，向下看喙尖与花蕊之间的细小光点 |
| 4 | [窗下](docs/screenshots/yuan/yuan-window.jpg) | 从嵌枝莲纹旁沿窗步行，回头看双扇透入的侧光与地面的反光 |
| 5 | [俯瞰](docs/screenshots/yuan/yuan-floor.jpg) | 看八面环廊、索坠的高低与三圈小莲座之间的通道。用滚轮变焦 |

### 鸢台的取景依据

[官方长安设定](https://pvp.qq.com/ip/region-detail-changan.html)将鸢台放在虞衡司最高处。参照[室内设定图](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690221211695.jpg)安排前景翼尖、两侧窗徽、金莲与悬索的遮挡关系。在 2068 × 1060 画幅中，原画中央机关鸢的喙尖约在 (1304, 365)，机位 1 投影约在 (1308, 364)。天井上方的回收机构参考[开合口外观](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690221666470.jpg)，内外景沿用同一组开合板坐标。

背向主镜头的开间、层高、索长与地面通道按可见结构推定。模型用 88 道悬索、主莲和 27 座高低错开的副莲组织内圈。银翎、莲瓣与窗徽是自行建模的立体构件。机关鸢和开合板保持静止。可从虞衡司沿楼梯进入鸢台。高处的外檐取景可切换到对应的观景位置。

## 虞衡司征兆阁

按 Z 或[从前厅看谛听门](http://127.0.0.1:8268/index.html?room=omen)。从[虞衡司外院](http://127.0.0.1:8268/index.html#city/yuheng)选「全部取景」中的「征兆阁」也能到这里。十一处室外站位在尚方阁及门庭与池廊下。按 Y 前往鸢台，V 前往会议厅，Z 切回征兆阁。按当前内景的快捷键返回原来的全城机位。

| 按键 | 浏览器实拍 | 看点与走法 |
| --- | --- | --- |
| 1 | [谛听门](docs/screenshots/omen/omen.jpg) | 从两根前柱之间斜看主门，两侧小檐下是铜轮，门后有一座圆阁 |
| 2 | [铜轮](docs/screenshots/omen/omen-wheel.jpg) | 拖动绕看轮毂、四片弯辐和开口的弧形铜座 |
| 3 | [链轮台](docs/screenshots/omen/omen-clerk.jpg) | 沿卷带和齿轮走向左阶，抬头看小阁下凸出的探臂 |
| 4 | [登阶](docs/screenshots/omen/omen-steps.jpg) | 按住 W 登上右阶，走到台面后向左平移至两根门柱间，再向前走到圆阁。可沿石屏内侧绕行 |
| 5 | [俯瞰](docs/screenshots/omen/omen-roofs.jpg) | 从门楼斜上方拖动绕看主脊、小檐和石屏收放的轮廓。滚轮变焦 |
| F | [轮徽](docs/screenshots/omen/omen-crest.jpg) | [直达门顶](http://127.0.0.1:8268/index.html?room=omen&view=crest)，按 W 移近，向侧面拖动看金叶、铜衬和木槽怎样咬合。按 1 回前厅 |

### 征兆阁的取景依据

[官方说明](https://pvp.qq.com/ip/region-detail-changan.html)将谛听门记为通报全城机关运作情况的装置。以[征兆阁设定图](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690221987868.jpg)为主视角参考，先定位门徽、两处轮心和双阶，再处理石屏对廊窗的遮挡与侧光。在 2068 × 1060 的实拍中，门徽中心约在 (1264, 216)，前侧两枚轮心约在 (1045, 511) 和 (1584, 471)。

设定图中，门顶五叶轮本体宽约 72 像素。模型把轮缘嵌进上梁的弧口，按外侧金弧的走向推定它与主轮同心。右侧回枝单独转入轮缘，暗铜衬板和木托收在下方的半圆轮廓内。上方山花里的半日沿横梁切平。卷叶背后的浮雕、凿纹、固定件和槽深按明暗与遮挡关系补绘。侧柱上的两枚铜轮留出通透的辐间空隙。

机件静止，未加入人物。链轮台、圆阁等名称用于指路。石屏背面、环廊开间、被遮住的地面、通道和三维尺寸由可见形状推定。取景与步行走同一座门，双阶、堂内和外院按同一份坐标衔接。

## 虞衡司会议厅

按 V 或[从入口斜看发言台](http://127.0.0.1:8268/index.html?room=council)。也可以在「去哪里」点虞衡司，再选会议厅。在厅内再按 V 回到切入内景前的位置。

| 按键 | 浏览器实拍 | 看点与走法 |
| --- | --- | --- |
| 1 | [入厅](docs/screenshots/council/council.jpg) | 沿前排高台左右移动，看近处的垂屏、小浑仪和远处轮屏相互错开 |
| 2 | [发言台](docs/screenshots/council/council-lectern.jpg) | 按 W 沿左阶登台，按 D 移至案前，抬头看折铜天灯。靠案后沿 S、A、S 退回左阶下台 |
| 3 | [轮屏](docs/screenshots/council/council-screen.jpg) | 走近两张书案，看三片弯叶、齿圈和后壁两座旋云龛 |
| 4 | [案间](docs/screenshots/council/council-desks.jpg) | 从西窗向东按 W 下阶，穿过两侧书案。两端走廊都可绕回入口 |
| 5 | [俯瞰](docs/screenshots/council/council-overview.jpg) | 拖动绕看两侧阶席、横向过道和洒在中央木地板上的环形光影 |

### 会议厅的取景依据

[官方长安设定](https://pvp.qq.com/ip/region-detail-changan.html)介绍了机关师们在这里讨论、修订机关律的用途。参照[会议厅原画](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690222205392.jpg)，用西廊横梁和后排案沿估计透视，再用三个不同距离的细部核对机位。在 2068 × 1060 的实拍中，近悬屏的尖端约在 (1036, 634)，小浑仪中心在 (1036, 685)，后排轮轴在 (1299, 692)。

厅内没有人物。原画未完整展示入口、被人遮住的台阶和背面。本版在发言台左前方安排四级踏步，给迎面铜轮留出位置。低案共 88 席，间距和排数按可见部分推定。卷面、悬屏和墙上的纹样由程序绘制，字形仅作装饰。

## 四季回廊

按 0 或在「去哪里」点曲池坊下的「四季回廊」，也可[直接进入](http://127.0.0.1:8268/#seasons)。默认是秋分。点左上方节气名可选二十四节气，按 `[`、`]` 或左右小箭头逐个切换。视角会留在原处。按 9 去曲池坊，按 0 返回之前的全城机位或巡览位置。

| 按键 | 浏览器实拍 | 看点与走法 |
| --- | --- | --- |
| 1 | [廊下](docs/screenshots/seasons/seasons.jpg) | 弧梁、长卷、方灯和两尾近处的鱼灯。按住 W 下阶踏石走进庭院，到树下向右下方转头可看茶案 |
| 2 | [树影](docs/screenshots/seasons/seasons-tree.jpg) | 从低处看弯曲的主干、林下光斑、花叶和岛岸。可沿草地移动 |
| 3 | [茶案](docs/screenshots/seasons/seasons-tea.jpg) | 看壶身瓜棱、釉面反光、青白蝶与红蜡印。壶嘴旁小盘的金色指示会跟着节气转动 |
| 4 | [小桥](docs/screenshots/seasons/seasons-bridge.jpg) | 按住 W 过拱桥，下桥后向左转沿环廊走。朝庭院内侧转头可看桥下的溪流、矮松与石岸 |
| 5 | [俯瞰](docs/screenshots/seasons/seasons-canopy.jpg) | 拖动绕看二层檐廊、树冠与水道。滚轮变焦。大雪时枝叶稀疏，更容易看清庭院平面 |

同一座院子的其他时节有[春分花枝](docs/screenshots/seasons/seasons-spring.jpg)、[芒种雨桥](docs/screenshots/seasons/seasons-rain.jpg)、[大暑流萤](docs/screenshots/seasons/seasons-summer.jpg)和[大雪覆庭](docs/screenshots/seasons/seasons-snow.jpg)。雨雪、落叶、鱼灯、萤火和蝴蝶都是静态取景，水面倒影随视角变化。切换节气时会调整光线、树冠、花叶、草色、水面和积雪，重新生成阴影。可在一层环廊、小桥和树下行走，也可沿西侧两段木梯登上二层。

### 四季回廊的取景依据

[长安设定](https://pvp.qq.com/ip/region-detail-changan.html)写明回廊的机关可以改变二十四节气的景色。[回廊原画](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690231086834.jpg)用于观察入口弧梁、木地板、竖棂、二层环廊、长卷、方灯和鱼形光饰。节气旁的短语参考[中国气象局的二十四节气专题](https://www.cma.gov.cn/ztbd/2024zt/jq/index.html)。画面是艺术化的季节组合，没有模拟真实日期、气温或逐时天气。

[《王者荣耀·荣耀之章碎月篇》第 2 集](https://v.qq.com/x/cover/mzc00200s86alsp/e0047rsynl3.html)有一段树下会面的场景。以下时间对应片长 25 分 42 秒的播放器版本。另一次打开显示片长 25 分 34 秒，树下镜头约早 8 秒，查找时以画面为准。

| 时间 | 画面证据 |
| --- | --- |
| 07:48–07:55 | 水渠边的青白蝶与信封上的蜡印 |
| 08:04–08:09 | 树干先向左弯再回转，光从枝叶间穿过。树旁是席垫、矮案和浅水，廊面高出草地 |
| 08:16–08:18 | 深蓝金线山形屏、石岸与有出檐的亭子 |
| 08:30 | 从溪面望向小桥，两端平台平缓，桥面起拱，近处矮松，桥后成片竹林 |
| 08:39–08:44 | 青瓷茶具和案旁的灯影 |
| 08:49–08:51 | 从上方看到绕树的窄水道、茶席方向与树冠宽度 |

这段会面没有明确标出地名，只取其庭院构造。回廊分为十六开间，岛岸、桥位、台阶、节气盘、题诗、树形、灯样与照明由本项目设计。从曲池坊可沿水上长廊走到四季回廊。两个入口之间的距离和方向由项目推定。

## 曲池坊与曲水流觞

按 9 进入[曲池坊](http://127.0.0.1:8268/#quchi)，再按 9 返回先前的全城机位或巡览位置。已打开的旧页面可以按 Ctrl + F5 刷新。

从栈桥望曲池桥，按 S 退到岔口，从两侧登岸入园。按 3 到花桥，向前过桥到花树下，往右过第二座桥。移动方向随视线改变。点击当前机位可复位。

| 按键 | 浏览器实拍 | 可看的细节 |
| --- | --- | --- |
| 1 | [入坊](docs/screenshots/quchi/quchi.jpg) | 水面倒影、篷船、曲池桥的山水圆窗、拱下灯雾与登岸码头 |
| 2 | [流觞](docs/screenshots/quchi/quchi-garden.jpg) | 拖动绕看六片曲岸、两座花桥和垂落的水帘，滚轮变焦 |
| 3 | [花桥](docs/screenshots/quchi/quchi-bridge.jpg) | 随拱面起伏步行，近看花枝、桥栏、案几和高低不同的坐垫 |
| 4 | [诗杯](docs/screenshots/quchi/quchi-cup.jpg) | 琉璃花口杯、瓣形托盘、金边和机关水道，可用滚轮变焦 |
| 5 | [金屏](docs/screenshots/quchi/quchi-fan.jpg) | 折扇屏、叠瓣框、松石和台阶，可在水面上换角度 |

### 曲池坊的取景依据

[长安设定](https://pvp.qq.com/ip/region-detail-changan.html)写明曲池桥是坊口，诗会以琉璃杯沿机关曲水传题。参考了[曲池桥](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690230946268.jpg)的水巷和两岸客舍、[机关船](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690237844954.jpg)的船身结构，以及[曲水流觞](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690230733591.jpg)的曲岸、水帘和悬画。

[《王者荣耀·荣耀之章碎月篇》第 1 集](https://v.qq.com/x/cover/mzc00200s86alsp/a0047tbsjbs.html)提供了更多近景。以下时间对应片长 28 分 49 秒的版本。

| 时间 | 画面证据 |
| --- | --- |
| 05:19–05:27 | 船上仰视弧形入口、瓦檐、山形圆窗和临水灯雾 |
| 05:35–05:40 | 弯月、扁圆悬灯、垂花树、转向的两座桥和贴水草岸 |
| 05:56 | 金扇、莲瓣形屏架、盆松与台沿 |
| 06:09–06:20 | 上层引水槽、浅蓝花口杯和托盘，蓝色水道两侧有金边 |
| 06:35–06:43、09:13–09:18 | 低案、写字用具、圆垫和从水面看去的庭院围墙 |

影片剪辑没有交代曲池坊在全城的精确坐标、从坊门到诗会的完整路径或各构件尺寸。模型接入全城，码头连接、岛岸形状、桥长、屏上山水画和灯位均由本项目设计。水面与灯光随视角重绘，花瓣、杯子和重天垫静止。没有新增人物或室内。全部模型和图案在浏览器里生成，运行不依赖外部图像或视频。

## 重华台与大明宫

从全城或朱雀门按 8，也可以[直接到重华台](http://127.0.0.1:8268/#terrace)。按 7 可回朱雀门。两处共用一份场景，按当前区域的数字键可回到进入前的全城视角或巡览进度。

| 按键 | 浏览器实拍 | 操作 |
| --- | --- | --- |
| 1 | [全景](docs/screenshots/terrace/terrace.jpg) | 拖动绕看，滚轮变焦。看圆台、两道弧形水池和铺到御阶上的羽纹 |
| 2 | [曲池](docs/screenshots/terrace/terrace-pool.jpg) | 沿内栏看莲灯、荷叶与水里摇碎的灯影 |
| 3 | [御阶](docs/screenshots/terrace/terrace-steps.jpg) | 按住 W 穿过双阙，沿 54 级台阶到中央宫门 |
| 4 | [宫门](docs/screenshots/terrace/terrace-gates.jpg) | 看门扇上的铜花、门环、拱券和两侧挂灯 |
| 5 | [回望](docs/screenshots/terrace/terrace-return.jpg) | 往南看重华台、朱雀门与城楼后的暮色 |

这里的「曲池」指重华台两侧莲池。圆台可以横向行走。御阶最上方留出石雕和灯座的位置，通道在宫门处收窄。大明宫暂时只开放至外门，侧殿与远景没有室内。没有新增人物。

[官网长安设定](https://pvp.qq.com/ip/region-detail-changan.html)记载了重华台与大明宫的前后关系。[重华台](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690217683445.jpg)用于核对圆台轮廓、弧形水道和贯穿阶面的朱纹。[大明宫](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690216868621.jpg)和[《万国盛会》](https://pvp.qq.com/ip/animation-detail.html?vid=p3272p1ca3c)约 00:21–00:24、01:19–01:29 对应宽出檐、两侧低于正殿的望楼和金色宫灯。沿用全城模型的中心位置。由朱雀门向北，118 个模型单位到重华台中心，235 个单位到大明宫中心。具体尺度、双鸟纹样、门环、玉饰和灯位是本项目的设计。

## 朱雀门与御桥

从「去哪里」进入朱雀门，或按 7，也可[直接打开朱雀门](http://127.0.0.1:8268/#gate)。再按 7 回到之前的全城机位或巡览进度。已打开的旧页面需要先按 Ctrl + F5 刷新。

按 1 后按住 W，从石螭之间走过御桥，经过两面立鼓，穿过朱雀门，再沿台阶登上重华台。按住左 Shift 可加快。想直接看门内景深，按 4 再往前走。门洞里转身可看见朱雀大道上的宝相天枢。

| 按键 | 浏览器实拍 | 适合观察的细节 |
| --- | --- | --- |
| 1 | [桥首](docs/screenshots/gate/gate.jpg) | 中轴、石螭、双鼓和宫阙相对位置 |
| 2 | [桥影](docs/screenshots/gate/gate-bridge.jpg) | 五孔石拱、河灯、临水台阶和倒影 |
| 3 | [立鼓](docs/screenshots/gate/gate-drums.jpg) | 朱雀纹鼓面、铜钉、绳索和漆木鼓架 |
| 4 | [门前](docs/screenshots/gate/gate-passage.jpg) | 宫灯、门钉、铜环和门后的宫道，向上看藻井 |
| 5 | [俯瞰](docs/screenshots/gate/gate-aerial.jpg) | 城楼翼墙、重华台、两侧弧形水池和大明宫外观 |

桥首、立鼓和门前均可步行，可从桥南穿过朱雀门，登重华台，继续到大明宫外门。在水上或高处取景时，按 WASD 接管飞行，按空格落在附近通路。滚轮变焦，H 隐藏界面，点击当前机位复位。触屏可拖动环顾或按住前进、后退。

取景参考了[朱雀门概念图](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690237288696.jpg)、[大明宫](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690216868621.jpg)、[重华台](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690217683445.jpg)和[《万国盛会》](https://pvp.qq.com/ip/animation-detail.html?vid=p3272p1ca3c)第 21 至 24 秒。宽檐门楼和白金色的宫阙分处前后。桥、鼓、城门及宫殿沿用全城样景的中轴位置。桥名、桥孔数量、尺寸、纹样、灯饰和暮色氛围均为本项目的设计或估算。

## 长乐水榭

在「去哪里」点长乐坊下的「长乐舞榭」或按 6 进入，也可[直接打开水榭](index.html#pavilion)。沿街步行可从长乐坊上桥进水榭，走到回廊和扇屏背面。再按 6 回到进入前的站位或巡览进度。

| 按键 | 观景点 | 操作 |
| --- | --- | --- |
| 1 | [临水](docs/screenshots/pavilion/pavilion.jpg) | 拖动绕楼观察桥、双层楼阁和倒影 |
| 2 | [莲台](docs/screenshots/pavilion/lotus.jpg) | 在台前绕看扇屏、莲灯与两侧鱼灯 |
| 3 | [回廊](docs/screenshots/pavilion/corridor.jpg) | 用 W、S 沿窗行走，留意窗影、柱础和梁间彩绘 |
| 4 | [飞檐](docs/screenshots/pavilion/roof.jpg) | 高处绕看主脊、成列的筒瓦、瓦当和檐角铜铃 |
| 5 | [台后](docs/screenshots/pavilion/backstage.jpg) | 在扇屏和回廊之间移动，向外看莲台与对岸 |

临水、莲台和飞檐可拖动绕看，按 WASD 接管飞行。在回廊和台后可用 WASD 行走。滚轮变焦，重复点当前机位可复位。触屏支持拖动和按住前进、后退。按 H 可隐藏界面。表中五张图均为关闭界面后的浏览器实拍，运行时无需加载。

建议先按 1 看月下全景，再按 2 观察绢面鱼灯、扇屏镶嵌和晶莲。按 3 进入廊下，窗棂的投影会从木地板延伸到柱础。停住镜头后画面分四帧细化，等边缘稳定再截图。更新前已打开的页面可按 Ctrl + F5 重新加载。

扇屏、弧形门廊和鱼灯参考了公开的[长乐舞榭概念图](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690229853970.jpg)。水上选址、楼阁比例、莲灯和环形机关均为本样景的设计。水榭与长乐坊之间的方位为项目推定。此处没有人群、可进入的室内或自动播放的动画。灯饰静止，水面倒影随相机更新。

## 长安全城

- 鼠标拖动或方向键环顾，滚轮变焦，WASD 移动，左 Shift 加快。触屏拖动观察、按住前进或后退。
- 按 1 从东南侧俯瞰朱雀大道，按 2 正视宫城中轴，按 3 回到长乐街步行，按 4 在屋檐上方观察。H 隐藏和恢复界面。
- 按 6 进入长乐水榭，7 到朱雀门，8 到重华台，9 到曲池坊，0 到四季回廊，J 到大理寺外院，K 到案牍库，L 到办事大堂，I 到经纬堂，U 到鸿胪寺演武场，B 到蕃武库，T 到玄都观，N 到地下诡市，P 到太极宫，X 到西市，Y 到鸢台，Z 到征兆阁，V 到会议厅。按当前区域的入口键返回来处。
- 按 5 或点全城图下方的「中轴巡览」，也可[直接打开巡览](http://127.0.0.1:8268/#tour)。拖动滑块，或按 W、S 在路线前后移动。点地名直接跳到该处，拖动画面可环顾，继续移动时视线会重新跟随路线。点击「退出巡览」回到之前选择的机位。
- 巡览从街面绕过天枢，穿门登台。自由观察也能沿地表、桥面和楼梯步行。外围楼群、云下街坊和一些殿宇只有外观，大明宫朝堂尚未建出。鱼灯和楼船保留静态陈设，未新增人群。

## 布局依据

[朱雀大道鸟瞰](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690236852124.jpg)是主构图参考。[官方长安设定](https://pvp.qq.com/ip/region-detail-changan.html)中，来宾由明德门入城，经过朱雀大道，从朱雀门通往宫城。重华台在大明宫前。宝相天枢属于万国盛会期间的临时建筑。

样景将宝相天枢放在主路广场上，护城河和桥位于朱雀门前。依据单幅透视图估算相对距离，实际街宽、长乐街在主路东侧的位置和院落分布都属于推定。[长乐街](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690230223922.jpg)保留了上元灯市元素。

长乐街南口以[腾讯上元灯市设定图](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690230172672.jpg)为构图参考。在 2068 × 1060 画幅中，以左上角为原点，沿右侧檐口、栏板等直线估算的沿街消失点约为 (1434, 930)。样景从南口向东偏北约 17° 仰望，模型中东西向平行线投影的消失点约为 (1435, 927)。单幅画面无法确定各楼的真实间距。人群遮住的摊底、拱后楼体和桥下步行折线按可通行空间推定。南口保留持盖和吹奏的木雕，未添加行人或手持红伞。

[明德门](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690236499285.jpg)、[朱雀门](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690237288696.jpg)、[宝相天枢](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690235295384.jpg)和[万国来朝](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690235623319.jpg)用于观察两侧楼阁、层檐、灯塔和节庆设施。楼船参考[皇家巡游](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690234188998.jpg)的悬浮楼阁和[花船送福](https://game.gtimg.cn/images/yxzj/zlkdatasys/images/image/20221121/16690234741026.jpg)的侧面栏灯。展翼铜首的铸纹、屋脊羽冠、山墙嵌饰与船底莲盘由本项目设计。楼船的内部尺寸和离地高度是建模推定值。

在 1030 × 526 画幅下，机位 1 对天枢柱顶、朱雀门主檐中心和宫殿最高屋脊中心的投影分别约为 (417, 133)、(565, 169) 和 (613, 26)。这些是模型投影坐标，供调整构图时复核。

## 视频取景记录

以下时间点按腾讯官方播放器计时。各片抽看关键画面，未在项目内存放视频或截图素材。

| 资料 | 可复核的画面 | 模型中的取舍 |
| --- | --- | --- |
| [《万国盛会》](https://pvp.qq.com/ip/animation-detail.html?vid=p3272p1ca3c) 00:09、00:21–00:24 | 明德门两翼延伸出城墙，朱雀门两侧可见大型立鼓，门上方露出更高的宫阙 | 门外增加引道、墙楼和挂幡，宫门前设一对立鼓。鼓架与桥面距离是估算值 |
| 同片 01:08–01:14、01:18–01:26 | 仰视时能看到蓝色花冠、垂幡和飘带，俯视时能分辨广场与宫城的远近 | 同一座天枢从街面和高处都能观察。原有鸟瞰机位保持不变 |
| [《不夜长安》](https://pvp.qq.com/ip/animation-detail.html?vid=k3220wh1ikh) 00:04–00:07、00:16–00:27、00:56 | 多层店阁面向巡游空间，楼船离地，临街高处和街面均可看见 | 调整灯廊高度和通道宽度，开放中间区域。楼船在明德门和广场之间的位置是本样景的选址 |
| [《永远的长安城》](https://pvp.qq.com/ip/animation-detail.html?vid=x05418am3l4) 00:05–00:08 | 近处楼阁、城墙和远处宫阙有明显视差 | 仅用于判断前后层次，没有套用早期宫阙的尺寸 |

另抽看了[《入局》](https://pvp.qq.com/ip/animation-detail.html?vid=m3279p2w02a)和[《不夜长安赛年概念片》](https://pvp.qq.com/ip/animation-detail.html?vid=x3220p0k9d2)。没有用其中的棋局、机关内部和转场推算地面街区。上元楼船和万国盛会天枢来自不同节庆，本版将它们并置以便比较空间尺度。巡览中的「御桥」是定位用的简称。

## 来源与实现

长安城完全依据《王者荣耀》的官方 CG、原画与[世界观设定](https://pvp.qq.com/ip/region-detail-changan.html)制作。几何、招牌、纹饰和天空由本项目代码生成。建筑微表面使用 CC0 来源，未打包游戏或影视素材。本项目为非官方复刻，MIT 许可仅适用于项目自有代码，未核验第三方内容的发行或商用授权。

- [avenue.js](src/city/avenue/avenue.js) 保存中轴位置、主机位和长乐街偏移，生成广场、明德门、灯塔、天枢及周围街坊。天枢的折瓣和飘带使用连续曲面。全城与朱雀门回望使用同一份天枢模型。
- [avenue-barge.js](src/city/avenue/avenue-barge.js) 生成楼船的船体、舷灯、莲盘、舱楼和屋脊。[avenue-figurehead.js](src/city/avenue/avenue-figurehead.js) 依据船体弧度生成船首和船尾的铜饰。两端、舱前和舷侧各设一组反射采样，随楼船近景载入。
- [avenue-court.js](src/city/avenue/avenue-court.js) 生成全城视角下的御桥、立鼓、朱雀门、重华台和宫城。门墩轮廓、鼓面和台心镶纹与近景共用构造函数。全城的屋顶落点也用于案牍库北墙城图。
- [city-sites.js](src/city/city-sites.js) 把各区建筑安装在全城坐标中，[city-world.js](src/city/city-world.js) 按距离和视野准备主体与邻院。绕看时会检查整段弧线和视线方向，让大理寺林上与瓦脊、西市屋顶、玄都观俯瞰在转向后保留近景。近景继续使用本地光照和定位，通过同一个深度缓冲绘制门外街道。远处使用简化轮廓，靠近后载入同一份实景，无须指定步行入口。
- [city-surface.js](src/navigation/city-surface.js) 从实体面找脚下承重面和头顶净空。[city-access.js](src/navigation/city-access.js) 提供建筑内外连线，[city-walk.js](src/navigation/city-walk.js) 和 [city-street-tour.js](src/navigation/city-street-tour.js) 处理道路、寻路、接管和回程。自由步行按地面与实际阻挡物计算，不限在带路线的中心。
- [city-cameras.js](src/navigation/city-cameras.js)、[city-destinations.js](src/navigation/city-destinations.js) 和 [city-directory.js](src/navigation/city-directory.js) 关联取景、可达楼层、步行目标及上级地点。[city-guide.js](src/navigation/city-guide.js) 负责位置栏、搜索和两种前往方式，[city-chart.js](src/navigation/city-chart.js) 绘制附近通路。
- [city.js](src/city/city.js) 负责长乐街、通用建筑、纸窗图集、节庆曲面着色、天空和地表。屋顶和圆形装饰按投影大小选取三角面。细件按面积分组，避免在小幅倒影里逐个绘制。全城图和普通外街停下时只重绘一次高清画面，再用显卡与同机位的移动末帧合成四帧过渡。绘制尺寸不变时跳过过渡。
- tools/pack-materials.cjs 将漆木、风化石面、灰墙、铜饰的明暗、粗糙度和法线打包为一张四层纹理，含缩小层约 3 MiB。西市另用七层石木、织物与瓦面数据，含缩小层约 5.25 MiB。[building-finishes.js](src/core/building-finishes.js) 负责加载与着色。漆面和铜件反光来自本地场景的预采样，按位置混合相邻采样。反光方向随镜头而变，无法精确匹配每个位置和每种灯光。来源及制作工具见[材质说明](vendor/materials.md)。
- [west.js](src/scenes/west/west.js) 组装西市街景并管理场景资源。[west-hall.js](src/scenes/west/west-hall.js)、[west-street.js](src/scenes/west/west-street.js)、[west-goods.js](src/scenes/west/west-goods.js)、[west-rail.js](src/scenes/west/west-rail.js) 和 [west-skyline.js](src/scenes/west/west-skyline.js) 分别生成茶楼与市楼、商铺、货摊陈设、高架与坊车、远房与树木。[west-roofs.js](src/scenes/west/west-roofs.js) 和 [west-workshop.js](src/scenes/west/west-workshop.js) 生成瓦垄、屋脊、卷檐、招牌及灯具。[west-patterns.js](src/scenes/west/west-patterns.js) 绘制釉下纹饰和远树。
- [west-ambient.js](src/scenes/west/west-ambient.js) 按实体构件计算遮蔽，[west-light.js](src/scenes/west/west-light.js) 负责灯笼照明和三种光照。天光与局部灯光两份空间纹理分别约占 5.46 MiB 和 1.64 MiB。西市先把不透明的方形构件写入深度缓冲，再绘制材质。明沟采用预先采集的街景光照，随水面法线与视线改变反光方向。西市没有每帧重绘整条街的水面倒影。
- [dali.js](src/scenes/dali/dali.js) 组装外院及地面。[dali-hall.js](src/scenes/dali/dali-hall.js)、[dali-gate.js](src/scenes/dali/dali-gate.js)、[dali-road.js](src/scenes/dali/dali-road.js)、[dali-mirror.js](src/scenes/dali/dali-mirror.js) 和 [dali-forest.js](src/scenes/dali/dali-forest.js) 分别生成主楼、双阙、石道、镜墙与树林。[dali-workshop.js](src/scenes/dali/dali-workshop.js) 提供共用构件。[dali-light.js](src/scenes/dali/dali-light.js) 配置三种光照，[dali-reflection.js](src/scenes/dali/dali-reflection.js) 按当前可见范围绘制立镜。
- [architecture.js](src/core/architecture.js) 生成各处近景共用的瓦作、斗拱、灯具、栏杆、树木和岩石。[gate.js](src/scenes/gate/gate.js) 生成朱雀门、开扇、藻井和挑灯，[gate-bridge.js](src/scenes/gate/gate-bridge.js) 与 [gate-drums.js](src/scenes/gate/gate-drums.js) 分别生成御桥和立鼓。[gate-precinct.js](src/scenes/gate/gate-precinct.js) 负责宫道、两段台阶、宫殿外观和远景。[terrace.js](src/scenes/terrace/terrace.js) 生成台面嵌花、莲池、双阙与宫门近景。[gate-light.js](src/scenes/gate/gate-light.js) 配置桥面、门洞和宫城的光照、天空与材质。
- [pavilion.js](src/scenes/pavilion/pavilion.js) 生成水榭、莲台、扇屏、步桥、枫树和远岸院落。[pavilion-ornament.js](src/scenes/pavilion/pavilion-ornament.js) 负责木构倒角、绢面鱼灯和九格纹样图集。水榭的瓦垄、扇骨、窗棂、柱础和花瓣都有独立的三维轮廓，木纹与细密浮雕通过材质表现。
- [archive.js](src/scenes/archive/archive.js) 组装案牍库并控制北墙显示。[archive-drum.js](src/scenes/archive/archive-drum.js)、[archive-platform.js](src/scenes/archive/archive-platform.js)、[archive-index.js](src/scenes/archive/archive-index.js) 和 [archive-desk.js](src/scenes/archive/archive-desk.js) 分别负责环廊藏架、圆台长阶、字墙城图与陈列案。[archive-printing.js](src/scenes/archive/archive-printing.js) 绘制图集，[archive-light.js](src/scenes/archive/archive-light.js) 处理天窗、金属、玻璃和石面倒影。
- [jingwei-plan.js](src/scenes/jingwei/jingwei-plan.js) 记录经纬堂的柱位、席面、曲屏与踏步，[jingwei.js](src/scenes/jingwei/jingwei.js) 共用这些坐标组装模型。[jingwei-inlay.js](src/scenes/jingwei/jingwei-inlay.js) 绘制绣幡、案卷和地毯，[jingwei-footings.js](src/scenes/jingwei/jingwei-footings.js) 生成家具脚下的阴影。[jingwei-light.js](src/scenes/jingwei/jingwei-light.js) 与 [jingwei-surfaces.js](src/scenes/jingwei/jingwei-surfaces.js) 负责窗光、灯色和材质。
- [chongming.js](src/scenes/chongming/chongming.js) 组装办事大堂、桥与阶台。[chongming-bird.js](src/scenes/chongming/chongming-bird.js)、[chongming-stacks.js](src/scenes/chongming/chongming-stacks.js) 生成重明鸟和印柱。[chongming-leaves.js](src/scenes/chongming/chongming-leaves.js) 和 [chongming-portal.js](src/scenes/chongming/chongming-portal.js) 共用门轴定位。[chongming-floor.js](src/scenes/chongming/chongming-floor.js)、[chongming-gallery.js](src/scenes/chongming/chongming-gallery.js)、[chongming-sky.js](src/scenes/chongming/chongming-sky.js) 处理水阶、回廊和天井。[chongming-inlay.js](src/scenes/chongming/chongming-inlay.js) 和 [chongming-surfaces.js](src/scenes/chongming/chongming-surfaces.js) 负责织纹、印面、蓝晶与铺地。[chongming-light.js](src/scenes/chongming/chongming-light.js) 负责室内光照与水渠反射。
- [yuan.js](src/scenes/yuan/yuan.js) 组装鸢台的莲座和鸢群。[yuan-hall.js](src/scenes/yuan/yuan-hall.js) 和 [yuan-lattice.js](src/scenes/yuan/yuan-lattice.js) 生成环廊、天井、悬索和格扇。[yuan-lotus.js](src/scenes/yuan/yuan-lotus.js) 和 [yuan-kites.js](src/scenes/yuan/yuan-kites.js) 生成莲座和机关鸢。[yuan-light.js](src/scenes/yuan/yuan-light.js) 处理顶光、斜穿窗格的薄雾与石面倒影。莲瓣和近处鸢翼的缝隙阴影见[材质说明](vendor/materials.md)。
- [omen.js](src/scenes/omen/omen.js) 组装征兆阁并管理构件分组。[omen-gate.js](src/scenes/omen/omen-gate.js)、[omen-bronze.js](src/scenes/omen/omen-bronze.js)、[omen-pediment.js](src/scenes/omen/omen-pediment.js) 与 [omen-roofs.js](src/scenes/omen/omen-roofs.js) 组合谛听门。[omen-stage.js](src/scenes/omen/omen-stage.js)、[omen-crown.js](src/scenes/omen/omen-crown.js)、[omen-hall.js](src/scenes/omen/omen-hall.js)、[omen-foyer.js](src/scenes/omen/omen-foyer.js) 和 [omen-silk.js](src/scenes/omen/omen-silk.js) 生成双阶、折面石屏、回廊和织幡。[omen-clerk.js](src/scenes/omen/omen-clerk.js)、[omen-relay.js](src/scenes/omen/omen-relay.js)、[omen-dials.js](src/scenes/omen/omen-dials.js) 生成前后机关。[omen-light.js](src/scenes/omen/omen-light.js) 处理两路阴影、蒸汽和 768 × 448 的地面反射。
- [council.js](src/scenes/council/council.js) 管理会议厅空间、通道和登台。[council-joinery.js](src/scenes/council/council-joinery.js)、[council-seats.js](src/scenes/council/council-seats.js)、[council-desks.js](src/scenes/council/council-desks.js) 生成木作和阶席。[council-lectern.js](src/scenes/council/council-lectern.js)、[council-screen.js](src/scenes/council/council-screen.js)、[council-bench.js](src/scenes/council/council-bench.js) 生成发言台、轮屏与后席。[council-wall.js](src/scenes/council/council-wall.js)、[council-gallery.js](src/scenes/council/council-gallery.js)、[council-canopy.js](src/scenes/council/council-canopy.js)、[council-tablets.js](src/scenes/council/council-tablets.js) 生成折壁、侧廊、天灯和垂屏。[council-light.js](src/scenes/council/council-light.js) 与 [council-inlay.js](src/scenes/council/council-inlay.js) 负责光照与纹样。[yuheng-finishes.js](src/core/yuheng-finishes.js) 提供会议厅与征兆阁共用的表面材质。
- [garden-pines.js](src/core/garden-pines.js) 提供盆松和松针。[seasons.js](src/scenes/seasons/seasons.js) 管理物候与地形。[season-gallery.js](src/scenes/seasons/season-gallery.js)、[season-garden.js](src/scenes/seasons/season-garden.js)、[season-tree.js](src/scenes/seasons/season-tree.js)、[season-tea.js](src/scenes/seasons/season-tea.js)、[season-lamps.js](src/scenes/seasons/season-lamps.js) 分别生成木廊、岛岸、主树、茶案与灯饰。[season-light.js](src/scenes/seasons/season-light.js) 管理晴雨、日夜、结冰、雪层和茶案近处的投影。
- [waterside-materials.js](src/core/waterside-materials.js) 负责瓦面、织物、金属、匾额、天光和水波。河灯在水面上有各自的光斑与涟漪，倒影随视角变化。
- [pavilion-optics.js](src/scenes/pavilion/pavilion-optics.js) 负责近景光照和成像。移动与静止共用静态阴影、窗光、接触阴影、灯雾和景深。清晰优先与固定分辨率按镜头矩阵和深度对齐前一帧，只在相同表面及当前颜色范围内复用细节。遇到大幅转向、视角突变、阴影失效和新露出的物体，优先用当前画面。景深和光照是实时近似。
- [scene-kit.js](src/core/scene-kit.js) 提供几何实例分组、鱼灯、光晕、可见范围裁剪和水面反射。普通街景反射缓冲为 384 × 216，启用街坊近景光照后为 736 × 414，水榭、曲池坊、四季回廊、案牍库、鸢台与御桥为 768 × 448。大理寺外院的地面和立镜各用一张 768 × 448。重华台双池共用一张 640 × 384 倒影，另烘焙一张台阶和庭院的静态阴影。护城河根据两岸范围单独裁剪。看不到对应水域时跳过它的反射绘制。
- [view.js](src/view.js) 负责输入、画质、机位、按需重绘和 WebGL 上下文恢复。清晰优先和固定分辨率上限约 369 万像素，像素比最高 2。轻量的静止上限约 190 万像素，移动采样上限约 60 万，像素比最高 1.5。自适应档按帧耗时调整着色尺寸。四次静止采样共用一次水面反射，等待上一次绘制完成再开始下一次，新输入可随时打断。
- vendor/three.min.js 取自 npm three 0.160.1，MIT 许可证见 vendor/LICENSE。为支持 file 协议使用经典脚本，浏览器会显示该构建已弃用的警告。

## 本地验证

### 全城步行与取景

- `node tools/check-city-routes.cjs` 检查 32 个地表地点及道路。批量修改通路后运行 `node --expose-gc tools/check-world-routes.cjs --all`。本轮从明德门出发，在实际碰撞模型中双向走遍 3,773 个节点间的 4,235 段路，共 8,470 个方向、191,496.888 米。再计入 15 个地点页的 460 个目的地及回程等测试，总共 581,053 步、274,134.839 米。米数含往返和重复路段。这是模型实走检查，不能覆盖每一种自由绕行。
- 288 个镜头可在取景位置原地接步，其中建筑内 90 个，街景和夜游共 198 个。另有 122 个镜头使用附近地面或对应楼层的观景位置。导览中的「地面观景」等备注会说明落点。高空和水面不生成不可见的临时地板。
- 32 个地表地点中，13 处标有「部分近景」。大明宫只开放至外门，朝堂、部分侧殿、远景房屋和云下楼阁未建出可用内景。地图选点和沿街前往都只能到已建出的部分。

### 动静画面对照

使用本机 Intel UHD 核显，在离线 Edge 的 2560 × 1440 视口内实拖同一段距离，回到原机位松手。对移动末帧和静止成像做整幅 50% 叠加，同时读取过渡中的每一帧。亮度用红、绿、蓝三通道按 1∶2∶1 加权，满量程为 255。

**松手时的跳变**取相邻两帧逐像素亮度绝对差的全屏均值，再挑出每个机位变化最大的一步。六处近景的平均值在清晰优先下从 4.43 降到 1.24，固定分辨率从 3.00 降到 0.97，轻量从 3.95 降到 1.17。全城图、中心城区、大道南段和柳荫长街四处在清晰优先下从 3.11 降到 0.80。对照分别取自各档加入停稳过渡前的版本。

**移动末帧与最终静帧的差距**单独列在下表。过渡可以缓和松手时的跳变，移动时的细线和反光仍会受采样量影响。固定分辨率下，表中最后四个机位的两帧逐像素相同。清晰优先与固定分辨率在这十处的最终静帧截图逐一相同。

| 机位 | 清晰优先 | 固定分辨率 | 轻量 |
| --- | ---: | ---: | ---: |
| 重华台全景 | 3.23 | 1.56 | 2.70 |
| 典客署取号案 | 2.07 | 0.83 | 1.99 |
| 长乐舞榭临水 | 4.18 | 2.17 | 3.53 |
| 地下诡市街口 | 4.50 | 2.12 | 4.61 |
| 征兆阁轮徽 | 3.31 | 1.55 | 3.31 |
| 太极宫御座 | 4.07 | 1.84 | 3.49 |
| 全城图 | 2.81 | 0.00 | 2.36 |
| 中心城区 | 4.24 | 0.00 | 3.61 |
| 大道南段 | 2.50 | 0.00 | 2.24 |
| 柳荫长街 | 2.88 | 0.00 | 2.38 |

运行 `node tools/check-motion.cjs --portable` 单独检查重华台和全城图。集中验收时加 `--all` 覆盖表中十处。加 `--discrete` 按独显启动器的参数单测固定分辨率，核对输出的显卡型号。加 `--out=目录名` 会新建目录，保留每组的移动末帧、静帧、等比例叠图和一份 `capture.json`。省略 `--portable` 可直接检查工程入口。该检查会读取画面像素，测帧率时应单独运行游览。

**流畅度**另用工程入口测量。清晰优先，视口 2560 × 1440，每处各按右方向键和拖动约 1.94 秒。以相邻绘制帧的时戳估计，全城图拖动约 28 帧/秒，重华台约 25，舞榭约 22，取号案约 36，轮徽约 34，地下诡市约 17，玄都观俯瞰约 19。核显在建筑密集处仍会出现慢帧。自适应采样量和经过的构件会随移动变化，结果只代表这次操作。

### 独显启动复测

在本机单独启动无头 Edge，确认 WebGL 2 使用 NVIDIA GeForce RTX 4060 Laptop GPU。按 1707 × 960 的浏览器视口和 1.5 像素比打开离线单文件，画质为固定分辨率。每处加载完成后连续往返拖动 8 秒，下面 4,448 个绘制帧都保持 2560 × 1440。帧率按绘制次数除以操作时长计算，末尾等待读取一个像素。本次短测不含首次载入、跨区编译和实体屏幕显示延迟。

| 机位 | 绘制帧数 | 约每秒帧数 | 95% 的帧间隔不超过 |
| --- | ---: | ---: | ---: |
| 全城图 | 767 | 95.7 | 12.6 毫秒 |
| 重华台全景 | 1,118 | 139.4 | 8.5 毫秒 |
| 典客署取号案 | 928 | 115.8 | 8.5 毫秒 |
| 地下诡市街口 | 675 | 84.2 | 12.7 毫秒 |
| 玄都观俯瞰 | 960 | 119.9 | 8.4 毫秒 |

独显上另做十处全幅叠加。精细近景仍有抗锯齿带来的差别。四处外景的移动末帧与静帧平均亮度绝对差都低于 0.001 色阶。同一机位连续静止重绘也可能有少量像素末位变化。检查会记录有变化的像素数和最大的单通道差值。

### 导览与离线验收

本轮单文件含 408 个脚本，26,308,059 字节。断网后从空目录打开，逐个点开 467 个不同入口，核对 460 个步行选项和直接取景切换，测试搜索、键盘接管、返回、浏览器历史、巡览、画质和四组窄屏，未记录外部请求或 WebGL 错误。另测三档画质、刷新记忆、十个机位的实拖画面、采样中途切换画质和 WebGL 上下文丢失后的恢复。窄屏为浏览器模拟，未在实体手机验证。

`node tools/check-guide.cjs` 在临时 Edge 环境检查目录、搜索、原处返回、步行、巡览和窄屏。打包后运行 `node tools/check-guide.cjs --portable --all`，将单文件复制到空目录，断网逐个打开所有导览入口，检查控制台、外部请求、WebGL 状态及取景名。需要 Playwright 和 Edge，完整逐项检查仅在集中验收时运行。

导览标题使用内联矢量楼阁。分组与别名见 [city-directory.js](src/navigation/city-directory.js)，沿线观景与地表近景见 [city-navigation.js](src/navigation/city-navigation.js)。调整机位后运行 `node tools/version-assets.cjs` 再打包。单文件按需解压脚本，材质、反射和接触阴影保留原数据。

### 脚本缓存和离线入口

修改脚本、样式或烘焙数据后，运行 `node tools/version-assets.cjs` 更新 `index.html` 中各资源的内容版本号，和改动一起提交。`node tools/version-assets.cjs --check` 只报告过期项。单独修改地址栏里的版本号不会更新已缓存的脚本。

涉及入口或公共脚本的改动可用 `node tools/check-startup.cjs` 手动复测，需要 Playwright 和 Edge。它在临时浏览器里预缓存一份缺少题字函数的旧脚本，从旧标签页先后打开征兆阁和会议厅的新链接，再通过本机网页和 `file://` 复查虞衡司西岸收核台。测试只使用临时本机端口，不修改日常浏览器的缓存。日常游览无需安装这些工具。

## 历次分区验证记录

以下是分区制作阶段的测试快照。旧版的独立加载方式、像素预算、入口和耗时保留作过程记录。当前版以[全城步行与取景](#全城步行与取景)和[动静画面对照](#动静画面对照)为准。

### 太极宫近景复测

运行 `node tools/check-taiji-routes.cjs` 检查六个步行起点、中轴往返、两侧廊道、折阶、池畔与桥面的不同步幅，以及御座、绢帘、栏墙和水边等处的阻挡。改动场景后先按[材质与通行数据说明](vendor/materials.md)重建，再用 `node tools/bake-taiji-paths.cjs --check` 核验通行数据。浏览器中检查八个机位、原位返回、目录入口和直达链接。5 与 R 为高位取景，切到 G 或 1 可回到地面。

### 地下诡市近景复测

用 `node tools/check-guishi-routes.cjs` 检查五个步行起点、七条双向路线、三种步幅、台阶高度和边界。修改几何后先按[材质与通行数据说明](vendor/materials.md)重建数据，再用 `node tools/bake-guishi-paths.cjs --check` 检查地面与接触阴影缓存。浏览器内从地表鸟瞰和步行状态分别进入并返回，核对位置，检查后巷上行、莲灯环绕、八个机位和绞盘直达链接。

### 玄都观近景复测

运行 `node tools/check-xuandu-routes.cjs`。脚本根据地面三角形和已烘焙的碰撞数据检查七个起点、十条双向路线、不同步幅下的台阶与滑移，以及居所起步和书案登阶。改动建筑、树石或地形后先按[材质与通行数据说明](vendor/materials.md)重建。用浏览器从全城鸟瞰与地面各进出一次，检查返回位置、八处机位拖动、窄屏换景和书案直达链接。

### 蕃武库近景复测

运行 `node tools/check-fanwu-routes.cjs` 从库门按 10 厘米网格检查地面连通，模拟七个地面机位的第一步、双向环行和斜撞柜台、兵架、门柱及矮架。用 Edge 复核演武场与蕃武库切换、从鸿胪寺外院与地面进入再返回、八个机位拖动和触屏菜单。

### 演武场近景复测

用 Edge 实拍八处机位，检查从鸿胪寺外景、地面步行进入演武场再原地返回，检查手机横竖屏菜单。运行 `node tools/check-yanwu-routes.cjs` 测试四段踏步和场地环路，包括正反两个方向及斜向阻挡。楼座、乐架和飞阁只允许在各自的取景范围内移动。

### 经纬堂近景复测

本机网页与直接打开 index.html 均在 Edge 中实拍六处机位，对应的 JPEG 文件哈希一致。通过全城图、地名录和大理寺四处入口检查进出与原地返回。以 5 厘米网格检查，约 697 平方米可行走区域连通，模拟 150,398 次移动，另检查 360 种步幅下的主案登阶高度。没有检测到视点与周围构件相交。

Intel UHD、无头 Edge、1430 × 781 窗口，转动视角，预热后每处取 32 个帧间隔。按上表顺序，清晰优先的中位数为 37.6、36.1、35.0、36.0、33.3、36.7 毫秒。轻量档以 1214 × 663 绘制，中位数为 32.3、32.9、31.8、32.9、28.9、33.6 毫秒。这些是窗口短测，未测全屏持续帧率。

清晰档六处分别拖动，松手后机位与画布尺寸保持一致。将最后一帧拖动画面与静止细化后的画面缩至 143 × 78 计算，逐点亮度绝对差的平均值为 0.35 至 0.91 级，满量程 255。局部细边仍会变化。

### 办事大堂近景复测

本机网页和直接打开 index.html 两种方式分别拍摄五处机位，逐张比对 JPEG 文件哈希，一致。另检查了全城图入内、J K L 互切、从水阶登台和返回原机位。以 5 厘米网格检查，步行区全部连通，模拟 275,824 次移动。停止拖动后相机姿态和画布尺寸不变。各处最后一帧拖动画面与停下细化后的画面缩至 143 × 78，平均亮度绝对差为 0.48 至 1.00 级，满量程 255。个别灯边和细线的变化会更大。

Intel UHD、无头 Edge、1430 × 781 窗口，按住右方向键，略过起始帧后各取 24 个帧间隔。按门廊、水阶、重明鸟、印柱、俯瞰的顺序，清晰档中位数为 37.1、44.7、70.3、46.4、46.2 毫秒。轻量档移动以 1214 × 663 绘制，中位数为 28.1、33.0、30.1、29.1、28.9 毫秒。测量时另有程序占用内存，两档为先后短测。清晰档近看重明鸟时转动会卡。

系统可分配内存回升后，以同一窗口复测，清晰档中位数为 35.1、43.8、37.4、37.7、38.4 毫秒，轻量档为 30.8、36.2、31.9、31.1、31.8 毫秒。两次测量的后台负载不同，未经控制实验无法把变化归因于内存。未测全屏长时间运行。

### 会议厅近景复测

用 Edge 离线打开五个机位，并从本机网页切换虞衡司的十一处室外机位和三个内景。实走左阶登台、移到案前并下台，核对回到室外近景与步行模式时的原站位。按 4 厘米间距检查通道连通性，模拟 128,752 次移动。五处拖动结束前后的相机和画布尺寸一致，缩至 143 × 78 比较，平均亮度绝对差约 0.76 至 1.33 级，满量程 255。

本机 Edge 使用 Intel UHD 核显，窗口 1430 × 781，按住方向键转动。每个机位略过起始帧后记录 24 个帧间隔。清晰档五个机位的中位数为 22.2 至 30.7 毫秒，轻量档为 17.1 至 21.9 毫秒。短测仅反映该窗口下的转动，未测试全屏长时间游览。

### 征兆阁近景复测

在本机 Edge 检查六个机位的网页和离线打开，核对轮徽直达、回前厅和内景切换。按 4 厘米间距检查步行区连通性，模拟 112,511 次移动，覆盖左右两阶、环绕圆阁、贴柱与斜走。比较六个机位的最后移动帧与停下细化后的画面，机位和绘制尺寸相同。缩至 143 × 78 比较，平均亮度绝对差约 0.68 至 1.12 级，满量程 255。这个指标只反映整体变化，细线局部仍会因抗锯齿采样不同而变化。

外金弧改为半圆前，在 Intel UHD、1430 × 781 窗口下，每个机位取 24 个移动帧间隔。按 1 至 5、F 的顺序，清晰档的中位帧耗时为 37.0、37.3、41.3、34.6、49.5、36.6 毫秒，轻量档以 1214 × 663 绘制，为 33.0、33.0、36.4、31.7、44.0、28.4 毫秒。俯瞰同时看到的屋面最多，两档都可能低于每秒 30 帧。数据只反映这次短测。

### 鸢台近景复测

通过本机 HTTP 和直接打开 index.html 两种方式检查五个机位。核验从开合口与步行站位进入、返回、重新载入，检查 320 至 1180 像素宽度的入口。模拟 79,692 步没有穿过莲座和垂索的行走边界，天井和窗下可互通。五处拖动停止后，相机位置和方向保持不变。静止时仍有四次边缘采样。

1430 × 781 窗口、无头 Edge、Intel UHD 核显，按住右方向键短测，每个机位去掉最初 8 帧，统计后续 32 个间隔。按天井、金莲、机关鸢、窗下、俯瞰的顺序，清晰档各机位的帧间隔中位数为 37.0、38.0、31.8、27.4、37.6 毫秒，轻量档为 31.9、34.3、27.9、23.4、35.3 毫秒。未测长时帧率、独显和真机手机。

### 西市近景复测

`eaf4018`，Windows 无头 Edge 159.0.4402.55，Intel UHD 核显。1280 × 720 窗口、清晰优先、隐藏界面、晴昼。每次从机位初始位置按住指定键，舍去前 4 个帧间隔，再取 26 个浏览器帧回调间隔，逐帧核对坐标有变化。单位为毫秒，中位数取中间两数的平均值。

| 机位与移动 | 中位数 | 第 90 百分位 |
| --- | ---: | ---: |
| 茶楼 W | 37.3 | 37.6 |
| 街口 W | 27.1 | 33.5 |
| 瓷摊 A | 24.8 | 25.2 |
| 坊车 D | 16.7 | 20.6 |
| 俯瞰 D | 29.2 | 33.3 |

2560 × 1440 窗口另取 20 个移动间隔。俯瞰的中位数在清晰优先下为 66.6 毫秒，在轻量下为 29.2 毫秒，茶楼分别为 41.8 与 29.0 毫秒。两档移动时分别绘制 1920 × 1080 和 1196 × 673。核显上大窗口清晰档仍有卡顿，连续绕行建议用「？」切至轻量。以上为短测，调度与机器负载会影响结果，未测独显和手机实机。

- 1344 × 780 下分别开关西市的遮挡预绘，五个固定机位在晴昼移动渲染时的 HDR 颜色逐像素一致。定稿实拍未检出非有限颜色值或 WebGL 错误。最繁忙的着色程序用了 14 个片元纹理单元，测试设备上限为 16。
- 在浏览器内切换灯光、模拟 WebGL 中断恢复、前进后退、进出场景、返回巡览进度 642 并检查静止停绘。离线从本地文件打开、重载并恢复画质时未发出网络请求。另以轻量场景替身检查全城与西市的界面布局，各 41 种窗口尺寸。
- 用实际按键从茶楼走到站台，再横移到坊车旁。另以 127 种步长检查往返和八处过沟位置。步行视点与三角面最近距离采样的最小值约 0.37 米。俯瞰在 28,847 处角度、半径组合下按低位视点与高楼包围盒检查，未发现相交。以上为采样检查。

### 建筑材质与移动复测

Windows 无头 Edge 159.0.4402.55 在这台笔记本上使用 Intel UHD 核显。以下为 1280 × 720、清晰优先、隐藏操作界面的短测，单位是毫秒，越低越好。没有测试 RTX 4060、手机或长时间运行。

| 位置与操作 | 旧版 GPU 中位数 | 新版 GPU 中位数 | 新版按键帧间隔中位数 | 新版按键帧间隔第 90 百分位 |
| --- | ---: | ---: | ---: | ---: |
| 朱雀大道鸟瞰，按 A | 23.83 | 22.35 | 33.3 | 41.5 |
| 宫城中轴，按 W | 11.80 | 9.23 | 8.4 | 20.7 |
| 长乐街，按 W | 25.15 | 19.95 | 29.1 | 33.4 |
| 长乐街檐上，按 D | 20.83 | 15.17 | 25.0 | 29.3 |
| 沿线巡览，从明德门出发，按 W | 23.39 | 16.26 | 29.1 | 33.4 |
| 长乐水榭回廊，按 W | 56.66 | 35.12 | 66.7 | 71.0 |
| 朱雀门门前，按 W | 60.92 | 33.47 | 45.6 | 62.6 |
| 重华台全景，按 A | 81.54 | 53.03 | 66.8 | 74.9 |
| 重华台御阶，按 W | 27.33 | 23.90 | 33.4 | 37.5 |
| 曲池坊入口，按 W | 71.07 | 60.42 | 85.5 | 108.1 |
| 四季回廊入口，按 W | 67.21 | 60.52 | 75.1 | 83.2 |
| 大理寺双阙，按 W | — | — | 70.8 | 75.1 |
| 案牍库残卷，按 D | 38.00 | 26.72 | 41.6 | 49.8 |

- GPU 计时对比材质调整前的 `6058c94` 和新版。每个机位在同一 WebGL 2 上下文中预热，逐步转动视线，每个角度轮换新旧版本的绘制顺序，共 32 对。计时使用 `EXT_disjoint_timer_query_webgl2`。大理寺外院是新增区域，没有旧版对照。
- 按键测试从指定机位出发，持续按住表中的字母键，舍去前 4 个帧间隔，再记录 26 个浏览器帧回调间隔，检查相机确有移动。两种测试的路线、负载和调度不同，不能把 GPU 耗时直接换算成实走帧率。偶数样本的中位数取中间两项的平均值。
- 曲池坊和四季回廊采用 `58b114e` 复测。其余区域取自 `ad23b01`，朱雀大道、巡览和重华台全景又在 `58b114e` 逐帧核对了位移。重华台从默认角度向左绕行，以免提前抵达右侧限位。

### 2560 × 1440 窗口下的画质选择

在同一台笔记本上按相同方向走动，每档舍去前 4 个帧间隔，记录 22 个间隔，逐帧确认相机位置在变化。相邻机位交替使用清晰档和轻量档作为起始画质。下表为 `58b114e` 的帧间隔中位数，单位为毫秒。

| 位置与操作 | 清晰优先 | 轻量 |
| --- | ---: | ---: |
| 朱雀大道鸟瞰，按 A | 66.6 | 41.7 |
| 长乐街，按 W | 52.1 | 37.6 |
| 重华台全景，按 A | 95.8 | 68.7 |
| 重华台御阶，按 W | 91.7 | 54.3 |
| 曲池坊入口，按 W | 127.0 | 89.6 |
| 四季回廊入口，按 W | 150.0 | 106.2 |

窗口保持 2560 × 1440。全城实际绘制尺寸分别为 2560 × 1440 和 1838 × 1034，近景移动时为 1920 × 1080 和 1196 × 673。核显上轻量档能缩短帧间隔，重华台俯瞰、曲池坊和四季回廊仍有明显卡顿。游览时可以从右上角的「操作与设置」切换画质，默认仍为清晰优先。

### 画面、操作与离线检查

- 大理寺外院用 Shift + W 从双阙外走到镜墙前，沿线登上两段石阶。另测了正反两侧观察镜墙、变焦、光照切换、进入案牍库和返回巡览位置。模拟 WebGL 上下文中断并恢复后可以再次操作。
- 这轮在桌面 Edge 中抽查了全城、巡览和各处近景。17 张新版实拍为 1792 × 1040。近景静止画面抽检的半精度颜色缓冲没有检出非有限值。没有用实机手机检查触屏。
- 曲池坊与四季回廊只在水中简化单片叶子和单朵花的轮廓，主画面与投影保留完整花叶。对照 `ad23b01` 抽查了 14 组 1280 × 720 画面，含春分、芒种、大暑与大雪。按 RGB 绝对差加权计算，每张画面的平均差异都低于 0.016 个灰阶，满量程为 255。水纹中的少量高光像素仍有变化。
- 浏览器切到离线状态后，直接打开本地 index.html，检查了机位、巡览进度、画质切换和刷新、静止后停止绘制，以及分区往返。没有发出 HTTP 请求，也没有捕获 WebGL 错误。

## 早期版本的验证记录

以下截图对照和性能数据仅对应当时的版本。查看当前建筑材质和操作表现请参考上面的复测。

Windows Edge 158，Intel UHD Graphics，桌面 1280 × 780、原画画幅 1030 × 526 与 390 × 844 模拟触屏。已检查直接打开、本机 HTTP、四个机位、六处巡览取景、键盘和模拟触屏拖动、暂停重绘与模拟 WebGL 恢复。[preview.jpg](docs/screenshots/avenue/preview.jpg) 和 [tour.jpg](docs/screenshots/avenue/tour.jpg) 是按 H 隐藏界面的浏览器实拍。没有真机移动端、独显或长时间性能结论。原版 Three.js 内保留文档链接、命名空间与颜色常量。

水榭另测了五个机位、场景往返、浏览器前进后退、全屏与 320 × 700 窄屏。切换后朱雀大道 1030 × 526 隐藏界面截图与 [preview.jpg](docs/screenshots/avenue/preview.jpg) 字节一致。水榭与巡览分别模拟 WebGL 中断并恢复，随后可再次切换场景。五个水榭机位的静止画面均检查了高动态范围缓冲，没有发现非有限的颜色值。中断采样后再回到回廊，截图与直接选择回廊一致。

### 朱雀门验证记录

本次在 Windows 无头 Edge 159 和 Intel UHD 核显上验证了 file 直接打开、本机 HTTP、五个机位、触屏模拟、全屏、WebGL 中断恢复、场景切换、历史前进后退和巡览位置保留。用 Shift + W 连续从桥首走到重华台，检查了 10 个位置的坐标和高度。320 至 390 像素的五组窄屏宽度中，标题和按钮没有重叠。原朱雀大道 1030 × 526 画面与 [preview.jpg](docs/screenshots/avenue/preview.jpg) 一致。

五个静止机位的半精度高动态范围颜色缓冲未发现非有限值。走动时保留门洞散射、凹凸、接触阴影和景深，降低绘制分辨率与接触阴影采样分辨率，停下后再用四次子像素采样细化。1920 × 1080 下固定相机，分别启用移动和静止渲染并缩到 320 × 180 比较，桥首、桥影、门前的全画面平均亮度差均小于 2 个灰阶（0 到 255）。运动中细线、反光和高频纹理的清晰度仍有差异。

同一机位往返后，浏览器统计的 WebGL 纹理、缓冲和程序数量一致。该检查不反映驱动的实际显存占用。没有进行独显、真机手机或长时间压力测试。

### 重华台验证记录

Windows 无头 Edge 159 下，按 Shift + W 实际从御桥走到大明宫外门，检查了 15 处高度并从台心横向走到内栏。另以 0.1 个模型单位为间隔，对中轴不同断面的视点范围作几何检查，3,238 处没有检出三角面穿入。测试只覆盖相机可行走范围。

在本机 HTTP 下检查了 7、8 切换复用同一场景、历史前进后退、巡览位置、停止重绘、320 至 930 像素的八种宽度与模拟 WebGL 中断恢复。也验证了 file 方式进入宫门机位。十个 1792 × 1040 机位的静止画面未发现非有限 HDR 颜色值或 WebGL 错误。与变更前同一浏览器下 1030 × 526 画幅的隐藏界面截图比较，朱雀大道、宫城中轴与长乐街三个画面完全相同。长乐水榭首帧细化完毕后有 22 个像素不同，通道差最多 2 个灰阶。

### 曲池坊验证记录

Windows 无头 Edge 159、Intel UHD 核显。直接打开 index.html 可进入诗杯。本机 HTTP 验证了入坊、返回巡览位置、历史前进后退、恢复 WebGL 上下文、切换场景后资源计数与静止停绘。检查了全城和曲池坊在 320 至 1157 像素之间的多种宽度。五个 1792 × 1040 实拍的 HDR 颜色缓冲未发现非有限值或 WebGL 报错。

步行几何检查覆盖水道、码头、草岸、两座桥的视点范围和两个近摄机位，481 种步长均可沿 W、A、W、D 到达东岸。实机浏览器用左 Shift 加速走完全程，1224 × 698 窗口共记录 171 个回调，帧间隔中位数为 40.9 毫秒，第 95 百分位为 81.4 毫秒。核显仍有卡顿，数据仅用于本机短程比较。未测试独显和真机手机。

对照曲池坊加入前的 f0e8779，1030 × 526 隐藏界面截图中，朱雀大道、宫城中轴、长乐街、朱雀门与重华台画面完全相同。长乐水榭有 24 个像素变化，单通道差最多 2 个灰阶。

### 四季回廊验证记录

Windows 无头 Edge 159、Intel UHD 核显。file 方式可直接看回廊，本机 HTTP 下检查了节气选择、历史记录、巡览位置、停绘和模拟 WebGL 恢复。选中小暑、茶案时中断图形设备，恢复后机位与节气保持不变。18 组窗口尺寸中，回廊和曲池坊的导航、节气条与步行按钮均未检测到重叠。

连续两轮走过全部 24 个节气，隐藏界面的第一轮有 24 种不同画面。立春、大暑、大雪抽查的第二轮实拍与第一轮一致。第二轮浏览器记录的几何与纹理计数没有增长。检查了 9 张 1792 × 1040 浏览器实拍的 HDR 缓冲，未发现非有限颜色或 WebGL 错误。对照 0f6c5b3，1030 × 526 下的朱雀大道、宫城中轴、长乐街、朱雀门、重华台和曲池坊五个机位的隐藏界面截图均一致。长乐水榭有 22 个像素不同，单通道最大相差 2 个灰阶。

检查了廊道、桥、台阶、庭院与茶案的视点范围，未检出固定三角面穿入。正反两向沿环廊通行，411 种步长均可从入口越过踏石到达树下，也可从桥头过桥。1224 × 698 窗口用 Shift + W 短测，廊下到茶案 35 个帧间隔的中位数为 66.8 毫秒，第 95 百分位为 88.6 毫秒。过桥 50 个帧间隔的中位数为 33.4 毫秒，第 95 百分位为 61.3 毫秒。靠近树冠仍有卡顿。资源计数不代表真实显存，未测独显或真机手机。

### 案牍库验证记录

Windows 无头 Edge 159、Intel UHD 核显。file 方式可打开北墙，本机 HTTP 验证了指针与快捷键切换、历史前进后退、巡览进度、静止停绘和模拟 WebGL 上下文恢复。原地连续切换三轮，机位不变，三轮稳定在 23 张纹理、216 份几何。全城与案牍库在 24 组尺寸下未检测到控件重叠。8 张 1792 × 1040 实拍的 HDR 颜色缓冲均未检测到非有限值或 WebGL 错误。

269 种步长分别从两边上、下楼梯，检查圆台、台阶、平台、环廊和近摄位置的视点，取样范围内未检出固定几何穿入。在 1224 × 698 窗口下实际用左 Shift 加速，沿圆台登右阶、横移后下左阶再到案前，188 个帧间隔中位数 34.6 毫秒，第 95 百分位 59.0 毫秒。长阶横穿路线 142 个间隔中位数 32.6 毫秒，第 95 百分位 38.5 毫秒。短测不代表持续帧率，未测独显和真机手机。

对照 ce10310 在 1030 × 526 隐藏界面后的截图，朱雀大道、宫城中轴、长乐街、朱雀门、重华台、曲池坊、四季回廊和林下茶案画面相同。长乐水榭有 22 个像素不同，单通道最大差 2 个灰阶。

### 重华台移动阴影与清晰度复测

接触阴影按实际读取深度的像素中心计算位置，避免站在远处转动镜头时墙面或石阶整片变暗。保留建筑投影、接触阴影和池面倒影，收窄广角画面的景深模糊和灯光扩散。

在 Windows 无头 Edge 159 中，按 D 绕台或按 W 前进，取最后一张移动画面与相同位置停稳后的第 4 次采样画面。将两张浏览器图缩至 384 × 216 后比较，俯瞰的全画面平均亮度差从 4.43 降至 0.06 个灰阶。清晰档五个机位的逐像素亮度绝对差均值为 1.19 至 1.65 个灰阶，满量程 255。灯、栏杆、细线和倒影仍有采样差异。

在 2560 × 1440 窗口和 2048 × 1152、125% 缩放下核验了画布尺寸、切换画质、保留变焦、重载、离线禁用存储、模拟 WebGL 恢复和静止停绘。网页请求高性能 GPU。无头 Edge 仍由 Intel UHD 绘制，清晰档下俯瞰绕行与御阶前进的帧间隔中位数分别约 154 和 65 毫秒。每个机位舍去前 6 帧后记录 22 个间隔。核显俯瞰仍有明显卡顿，未验证 RTX 4060 的帧率。

### 调整画质前的性能对照

全城与各处近景共用浏览器画布。切换时释放上一处的几何、材质、纹理和渲染缓冲。各处近景按需创建自己的光照贴图。此处为早期画质预算和几何分区调整前的记录。

这台笔记本的无头 Edge 测试使用 Intel UHD 核显。模拟 2560 × 1440 窗口，近景移动时绘制尺寸为 1196 × 672，静止后为 1837 × 1033。每次按数字键复位后开始移动，跳过最初 6 个帧间隔，再统计 28 个 requestAnimationFrame 间隔。

| 近景机位与动作 | 本轮平均回调次数 / 秒 | 帧间隔中位数 |
| --- | ---: | ---: |
| 水榭 1 临水，按 D 绕行 | 约 14 | 71 毫秒 |
| 水榭 3 回廊，按 W 行走 | 约 8 | 133 毫秒 |
| 朱雀门 1 桥首，按 W 行走 | 约 14 | 75 毫秒 |
| 朱雀门 4 门前，按 W 行走 | 约 17 | 63 毫秒 |

水榭记录来自 Edge 158，朱雀门记录来自 Edge 159。核显在移动时仍可能明显卡顿。短测受后台负载影响，只作为后续复测的对照，不能代表持续显示帧率或独显表现。
