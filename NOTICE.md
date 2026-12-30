# Re-QShow · 素材来源与版权说明

## 原始作品与整理来源

**QQ 秀**是腾讯推出的虚拟形象装扮产品。QQ、QQ 秀等名称仅用于说明本项目的兼容对象及历史背景。相关商标、原始美术、动画、角色及其他作品的权利归腾讯或各自的权利人所有。

**Kay Zeng（[@kayzeng777](https://github.com/kayzeng777)）** 制作了 [QQ Show 2000](https://github.com/kayzeng777/qq-show)。Re-QShow 1.0 的本地版本使用了该项目整理的装扮素材、中文名称及分类数据，参考其图层顺序、前后发配对和互斥规则。感谢作者整理和保存早期中文互联网的视觉资料。

- [上游项目及本版核对的版本](https://github.com/kayzeng777/qq-show/tree/f20f19478ae0dffd29ea79908f568665fc5baad0)
- [作者与历史素材来源说明](https://github.com/kayzeng777/qq-show/blob/f20f19478ae0dffd29ea79908f568665fc5baad0/index.html)
- [装扮分类及素材路径](https://github.com/kayzeng777/qq-show/blob/f20f19478ae0dffd29ea79908f568665fc5baad0/src/data/categories.ts)

上游项目说明 GIF 来自 [Internet Archive](https://archive.org/) 的历史存档。本项目未逐件核实每张图片的最初作者和存档时间。存档、整理与原始美术创作属于不同工作。

## 公开发行版

GitHub Releases 的 1.0.0 安装包使用 Re-QShow 自带的原创矢量示例衣橱（`app/starter.cjs`）。它与截图中展示的经典素材库独立。通过设置导入的图像只保存在用户的本地数据目录，不会随公开版分发。

## 本地导入与调整

Re-QShow 的导入器读取本地分类表，计算缩略图的可见范围，保留前后发配对。对于已知的两处格式问题，「墨镜栗子头」以实际的 PNG 格式载入，「可爱兔子贝雷」使用可读取的首帧。原名为「2」的套装在界面中显示为「玫红花影长裙」。原始目录保持不变。

## 界面截图

README 中的图片由 Re-QShow 1.0 使用临时存档在 Windows 上离屏截取，保存在 `docs/screenshots/`。starter.png 展示内置原创衣橱，其余截图展示导入 QQ Show 2000 兼容素材后的界面和操作效果。图中装扮及其他第三方作品仍归各自权利人所有，截图展示不授予提取、再分发或商用这些作品的许可。

## 权利边界

- 本项目由 [aodiliu0324](https://github.com/aodiliu0324) 独立维护。未获得腾讯或上游作者的官方背书，亦不主张拥有上述第三方素材的版权。
- 在核对的上游版本中未见覆盖整套素材再分发的明确许可。公开仓库不附带第三方素材库、分类数据副本或含素材的二进制包。请只导入有权使用的文件，另行分发或商业使用前请核实所需授权。
- Re-QShow 原创部分的版权归相应权利人所有，当前未另行授予开源许可证。公开展示、署名和致谢不构成对任何第三方作品的再授权。
- [Electron](https://github.com/electron/electron/blob/main/LICENSE)、[Pillow](https://github.com/python-pillow/Pillow/blob/main/LICENSE) 等依赖遵循各自的许可证。本地构建保留 Electron 运行时的许可文件和 Chromium 第三方声明。

## 联系

如需补充署名、纠正来源或提出移除请求，请在 [项目 Issues](https://github.com/aodiliu0324/Re-QShow/issues) 提供涉及的文件名、相关链接与问题描述。请勿公开敏感个人信息。
