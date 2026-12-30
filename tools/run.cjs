// Keep CLI invocations independent of Electron-based terminal hosts.
const path = require('node:path')
const fs = require('node:fs')
const { spawnSync } = require('node:child_process')
const root = path.join(__dirname, '..')
const checking = process.argv[2] === '--check'
const executable = checking ? path.join(root,'dist','Re-QShow','Re-QShow.exe') : require('electron')
const env = { ...process.env }
delete env.ELECTRON_RUN_AS_NODE
const result = spawnSync(executable, checking ? ['--qs-check'] : ['.'], {
  cwd: root, env, stdio: 'inherit', windowsHide: checking, timeout: checking ? 45000 : 0
})
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status || 1)
if (checking) {
  const report = fs.readFileSync(path.join(root,'check','report.txt'),'utf8')
  console.log(report)
  if (!report.trim().endsWith('PASS')) process.exit(1)
}
