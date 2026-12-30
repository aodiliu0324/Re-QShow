<div align="center">

# Re-QShow

**把当年聊天窗口右侧的 QQ 秀，放到今天的桌面上。**

macOS（Apple 芯片 / Intel） · Windows x64 · v1.0.0 · Electron 45 · 本地存档 · 离线换装

[界面预览](#界面预览) · [快速开始](#快速开始) · [操作指南](#操作指南) · [构建与测试](#构建与测试) · [素材与版权](#素材与版权)

</div>

| 下载后直接体验 · 原创衣橱 | 导入自己的素材后 · 经典衣橱 |
| --- | --- |
| [![公开版内置的原创套装与伙伴](docs/screenshots/starter.png)](docs/screenshots/starter.png) | [![在本地导入经典素材后的衣橱](docs/screenshots/ward.png)](docs/screenshots/ward.png) |
| 内置 81 件装扮，覆盖 20 类 | 示例素材共 1,239 件，需另行准备 |

Re-QShow 是一款可以换装的桌宠。双击人物，给她挑一顶贝雷帽、换一套衣服，再带上一只小橘猫。点「应用到桌面」，关掉衣橱，她就留在桌面上了。

## 下载与安装

**[前往 GitHub Releases 下载 Re-QShow](https://github.com/aodiliu0324/Re-QShow/releases)**

| 平台 | 选择文件 | 安装方式 |
| --- | --- | --- |
| Windows x64 | `win-x64.zip` | 完整解压后运行 Re-QShow.exe |
| Apple 芯片 Mac | `mac-arm64.dmg` | 把 Re-QShow 拖至「应用程序」再打开 |
| Intel Mac | `mac-x64.dmg` | 把 Re-QShow 拖至「应用程序」再打开 |

Mac 可在「关于本机」确认芯片。Mac 包使用 ad hoc 签名，未经 Apple Developer ID 签名或公证。Windows 包未签名。系统可能提示未知发布者或阻止启动，请先确认文件来源和 SHA-256。

**公开版自带 81 件原创装扮，无需额外下载即可运行。** 经典衣橱截图来自本地导入版。若已有权使用 [Kay Zeng 整理的 QQ Show 2000](https://github.com/kayzeng777/qq-show) 格式的完整素材，请在「设置 → 导入本地经典素材」选择同时包含 `assets` 和 `src/data/categories.ts` 的目录，确认后自动重启。两套衣橱分开存档，可在设置中切换回原创版。再次导入会替换本地素材缓存。

在 Mac 上点击菜单栏星星可打开菜单，点击 Dock 图标可唤回衣橱。使用 ⌘Z 撤销、⇧⌘Z 重做。全屏隐藏针对 macOS 原生全屏空间，与 Windows 的前台窗口检测不同。macOS 数据目录为 `~/Library/Application Support/Re-QShow`，Windows 为 `%APPDATA%\Re-QShow`。原创搭配存为 `starter-closet.json`，经典搭配存为 `closet.json`，导入素材缓存为 `library.json`。

## 界面预览

<img align="right" src="docs/screenshots/pet.png" width="155" alt="透明桌宠与双击换装提示气泡">

### 只留一个人在桌面上

- **透明悬浮**　按住人物拖到桌角，滚轮可在 100% 到 300% 之间调节大小。鼠标可以穿过人物周围的透明区域。
- **轻量互动**　单击人物会弹出问候和爱心。拖动时人物会轻轻摇摆，松手后回弹。服装和表情保留了原有的 GIF 动效。
- **安静陪伴**　可以关闭气泡、取消置顶，也可以设置为全屏应用运行时隐藏。开机启动和全屏隐藏默认关闭。
- **离线使用**　完成依赖安装和素材导入后，无需登录 QQ，也不需要连接后端服务。

<br clear="right">

### 择一套妆发，换一处风景

| 搜索与试穿 | 背景与特效 |
| --- | --- |
| [![搜索眨眼，显示 13 种妆容](docs/screenshots/search.png)](docs/screenshots/search.png) | [![预览冰独角兽背景与人物搭配](docs/screenshots/scene.png)](docs/screenshots/scene.png) |
| 输入「眨眼」可跨分类查找。蓝色对勾标出当前穿戴的单品。 | 叠加背景、布景、特效、边框和称号。卸下背景即可回到透明模式。 |

<details>
<summary>查看桌宠设置和软件内的素材致谢</summary>

| 桌宠设置 | 关于与致谢 |
| --- | --- |
| ![设置窗口中的大小、置顶、气泡、全屏隐藏和开机启动选项](docs/screenshots/settings.png) | ![关于窗口中的 Kay Zeng 署名与版权说明](docs/screenshots/about.png) |

</details>

以上是 Windows 版程序使用临时存档生成的真实界面截图。使用[已验证的分类版本](https://github.com/kayzeng777/qq-show/tree/f20f19478ae0dffd29ea79908f568665fc5baad0)导入后，共有 **20 个分类、1,239 件可选装扮**。另有 28 张配套后发随发型自动叠加，不单独计数。

## 快速开始

下载发行包的用户可跳至[操作指南](#操作指南)。源码开发使用 Node.js 24。安装依赖后可直接体验原创衣橱。以下为 macOS 终端命令，Windows 可使用 npm.cmd。

```sh
git clone https://github.com/aodiliu0324/Re-QShow.git
cd Re-QShow
npm ci
npm start
```

在目标平台运行 `npm run package` 构建当前架构的公开版本。构建仅复制指定文件，不打包本机导入的素材；离屏检查通过后输出至 `dist/public/`。Mac 需要 Xcode Command Line Tools，Windows 需要 Python 和 .NET Framework 编译器。GitHub Actions 的 Build Re-QShow 工作流会在三台对应架构的主机上分别打包。

### Windows 本地素材构建（可选）

#### 1. 准备环境

以下命令适用于 Windows x64 的 PowerShell。测试环境使用 Git、Node.js 24、Python 3.12 和 Pillow。首次安装 npm 依赖和 Electron 运行时需要联网。

```powershell
git clone https://github.com/aodiliu0324/Re-QShow.git
cd Re-QShow
npm.cmd ci
python -m pip install Pillow
```

#### 2. 导入本地素材

先确认素材目录中同时存在 `assets` 和 `src\data\categories.ts`。下面是兼容目录的示例，导入时选择最外层的 `qq-show-main`。

```text
qq-show-main/
├── assets/
│   ├── front-hair/
│   ├── back-hair/
│   ├── makeup/
│   ├── outfit/
│   └── … 其他图层目录
└── src/
    └── data/
        └── categories.ts
```

把下面第一行改为你的实际目录。路径中有空格或中文时请保留引号。

```powershell
$source = "D:\Resources\qq-show-main"
npm.cmd run import -- "$source"
```

导入器读取分类表、复制所需图片、计算缩略图范围，并保留前后发配对。来源目录保持不变。导入结果写入 `app/assets/` 和 `app/catalog.json`，这两处已由 Git 忽略。首次导入上述版本时，终端会显示 `1239 items`。

#### 3. 启动桌宠

```powershell
npm.cmd start
```

首次启动会打开衣橱。以后打开程序时会恢复上次应用的装扮和位置。双击人物或托盘中的黄色小星星可以再次打开衣橱。

## 操作指南

**试穿、存搭配和应用是三个独立操作。** 例如，先点「随机换装」试几套，遇到喜欢的就点「存搭配」并命名。最后从「搭配簿」里选一套，点「应用到桌面」。试穿期间，桌面上的人物保持原样。

| 在哪里 | 操作 | 结果 |
| --- | --- | --- |
| 桌面 | 单击 / 双击人物 | 打招呼 / 打开衣橱 |
| 桌面 | 按住拖动 / 滚轮 | 移动人物 / 调节大小 |
| 桌面 | 右键人物 | 随机换装、隐藏、置顶或调整气泡 |
| 衣橱 | 单击单品 / 再点一次 | 试穿 / 卸下 |
| 衣橱 | 单品右上角的心形 | 收藏或取消收藏 |
| 衣橱 | 左右方向键或列表内滚轮 | 翻页 |
| 衣橱 | `Ctrl+Z` / `Ctrl+Y` | 撤销 / 重做 |
| 衣橱 | 还原 | 回到当前桌面穿搭 |
| 衣橱 | `Esc` 或关闭窗口 | 关闭衣橱，桌宠继续运行 |
| 系统托盘 | 右键小星星 → 找回桌宠 | 将人物移回主屏幕 |
| 系统托盘 | 右键小星星 → 退出 Re-QShow | 完全退出程序 |

**换装规则**　套装会替换上装和下装，单穿上装或下装会卸下套装。完整妆发会替换单独的发型与妆容。没有选中基础单品时会补上默认图层。不同年代的素材有少量尺寸差异，部分组合可能出现轻微错位。

## 构建与测试（Windows 本地素材版）

先退出正在运行的同目录构建版本，再在仓库根目录执行以下命令。

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run check
```

| 命令 | 用途 |
| --- | --- |
| `npm.cmd test` | 验证图层互斥、默认装扮和 500 次随机搭配。无素材时使用模拟数据，跳过完整素材检查。 |
| `npm.cmd run build` | 从本地素材和源码构建 Windows x64 程序，入口在 `dist\Re-QShow\Re-QShow.exe`。 |
| `npm.cmd run check` | 用临时存档启动已构建的程序，离屏验证换装、收藏、搭配簿、搜索、缩放、存档读写及图片解码。报告和截图写入 `check/`。 |
| `python tools/release.py` | 将构建目录打包成 `dist\Re-QShow-1.0.0-win-x64.zip` 并检查压缩包完整性。 |

构建脚本在 Windows 上使用 .NET Framework 4.x 的 C# 编译器构建全屏检测助手。移动程序时请复制整个 `dist\Re-QShow` 文件夹。**本地打包会带上导入的素材**，请勿将生成物直接提交到仓库。

## 存档与升级

- 设置、位置、当前装扮、收藏与搭配簿保存在 `%APPDATA%\Re-QShow\closet.json`。同目录的 `closet.json.bak` 保留上一份存档。
- 备份或恢复前请先从托盘退出。换电脑时，除存档外还需要使用相同的素材目录和分类标识。
- 旧版「星愿衣橱」用户首次启动 Re-QShow 时，如果没有新版存档，程序会尝试从 `%APPDATA%\StarCloset` 读取旧存档。旧文件保持不变。若之前开启了开机启动，请在旧版关闭后再在新版开启。

## 常见问题

<details>
<summary>启动时提示需要导入素材，或者找不到 categories.ts</summary>

确认传给导入命令的是包含 `assets` 和 `src` 的根目录。仅有一批 GIF 文件无法还原分类、图层和前后发配对。可在 PowerShell 中检查下面两条命令是否都返回 `True`。

```powershell
Test-Path "$source\assets"
Test-Path "$source\src\data\categories.ts"
```

</details>

<details>
<summary>桌宠背后为什么有一块矩形背景？</summary>

打开「场景 → 背景」，再次点击带蓝色对勾的背景，再点「应用到桌面」。衣橱预览台本身的渐变和底座只在衣橱中显示。

</details>

<details>
<summary>换了显示器后，找不到桌宠怎么办？</summary>

在 Windows 任务栏通知区域展开隐藏图标，右键黄色小星星，选择「找回桌宠」。若正在运行全屏应用，也可先退出全屏再检查隐藏设置。

</details>

<details>
<summary>为什么没有全屏隐藏选项？</summary>

该选项依赖 `app/fullscreen.exe`。直接运行源码时可先执行一次构建。若构建后仍缺少该文件，请检查系统是否安装了 .NET Framework 4.x 的 64 位 C# 编译器。全屏判断依据前台窗口边界，部分无边框应用的表现可能不同。

</details>

## 源码导航

| 文件 | 职责 |
| --- | --- |
| [app/main.cjs](app/main.cjs) | 窗口、系统托盘、显示器定位与存档 |
| [app/model.js](app/model.js) | 分类、随机搭配、穿戴互斥、图层顺序 |
| [app/pet.js](app/pet.js) | 点击响应、透明区域命中判断和互动效果 |
| [app/ward.js](app/ward.js) | 衣橱、搜索、收藏和搭配簿 |
| [tools/import.py](tools/import.py) | 校验图片路径、导入分类和处理已知的文件格式问题 |
| [app/check.cjs](app/check.cjs) | 打包程序的离屏自检与截图 |

## 素材与版权

感谢 **Kay Zeng（[@kayzeng777](https://github.com/kayzeng777)）** 制作 [QQ Show 2000](https://github.com/kayzeng777/qq-show)，整理经典装扮、中文名称和分类。Re-QShow 参考了该项目的图层顺序、发型配对及互斥规则。根据[上游项目说明](https://github.com/kayzeng777/qq-show/blob/f20f19478ae0dffd29ea79908f568665fc5baad0/index.html)，相关 GIF 来自 Internet Archive 的历史存档。

QQ 秀是腾讯的虚拟形象装扮产品。截图中的原始美术、动画、商标及第三方角色归各自权利人所有。Re-QShow 为独立的非官方项目，未获得腾讯或上游作者的官方背书。当前源码未另行授予通用开源许可证。

请阅读 [素材来源与版权说明](NOTICE.md)。发现问题、需要更正署名或提出移除请求，可通过 [GitHub Issues](https://github.com/aodiliu0324/Re-QShow/issues) 联系维护者。请勿公开上传个人存档、证件或未经许可的素材包。
