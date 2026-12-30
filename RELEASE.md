## Re-QShow 1.0.0 · Windows x64

[**下载 Re-QShow-1.0.0-win-x64.zip**](https://github.com/aodiliu0324/Re-QShow/releases/download/v1.0.0/Re-QShow-1.0.0-win-x64.zip)

### 运行方式

1. 在 Windows 10 / 11 x64 上完整解压 ZIP，保留同目录文件。
2. 运行 `Re-QShow.exe`，无需安装 Node.js、Python 或注册账号。程序没有代码签名，Windows 可能显示未知发布者提示。请核对来源和下方的 SHA-256。
3. 双击人物打开衣橱，单击打招呼。按住拖动，滚轮缩放。关闭衣橱后，右键系统托盘的星星可找回人物或退出。

### 装扮与存档

- 内置 20 个分类、81 件原创示例装扮。支持搜索、收藏、随机换装、搭配簿和本地存档。
- 经典 QQ 秀装扮需自行导入。选择「设置 → 导入本地经典素材」，选中同时包含 `assets` 和 `src/data/categories.ts` 的兼容目录，确认后程序自动重启。两套衣橱分别保存搭配和收藏。
- 请只导入有权使用的素材。感谢 [Kay Zeng 的 QQ Show 2000](https://github.com/kayzeng777/qq-show) 整理历史素材及分类。原始美术、商标归腾讯或各自权利人所有。详见[版权说明](https://github.com/aodiliu0324/Re-QShow/blob/main/NOTICE.md)。

安装包已通过 Windows x64 离屏自检。可在下载目录用 PowerShell 执行 `Get-FileHash .\Re-QShow-1.0.0-win-x64.zip -Algorithm SHA256` 检查文件。