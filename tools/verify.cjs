const fs = require('node:fs')
const path = require('node:path')
const app = path.resolve(__dirname, '../app')
if (!fs.existsSync(path.join(app,'catalog.json')) || !fs.existsSync(path.join(app,'assets'))) {
  console.error('Re-QShow 需要先导入本地素材。请阅读 README.md 并执行 npm run import -- "素材目录"。')
  process.exit(1)
}
