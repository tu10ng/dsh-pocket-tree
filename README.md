# DSH 任务树 · dsh-pocket-tree

在 DeepSeek Harness 左侧栏点击「任务树」，在主区域编辑独立的树形任务列表。允许安装在 DSH `0.3.x`（含预发布版），已在 `0.3.0-rc.2` 上验证。

- `Ctrl+Enter` 追加顶层任务，`Alt+Enter` 在当前项之后插入同级任务。快捷键只在任务树内生效。
- 单击文字编辑，`Enter` 追加子任务，`Shift+Enter` 在任务内换行。悬停时使用 `+` 添加子项，使用垃圾桶删除子树。
- 空白任务按 `Backspace` 删除当前行，光标回到上一条可见任务的末尾。若有子任务，会保留并提升一级。
- 点圆点切换完成状态，点箭头折叠。拖动节点图标到另一行的上沿、中央或下沿，分别插入到前面、成为子项或插入到后面。

数据自动保存在当前浏览器、当前站点的 localStorage，不绑定 DSH 会话，不跨设备同步。清除站点数据会删除任务。

## 开发

客户端通过 DSH ModuleLoader 加载，无需构建。将仓库目录以 `link:` 加绝对路径作为本地插件包安装并启用。开发依赖仅用于浏览器测试：

```sh
npm ci
npx playwright-core install chromium
npm test
```
