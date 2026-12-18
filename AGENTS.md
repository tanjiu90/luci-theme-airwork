# luci-theme-airwork 项目开发与发布规范

<!-- agy-project-release-policy-reference:2026-10-15 -->
本独立仓库置于通用正式项目目录 `E:\Angent\Projects\luci-theme-airwork`，遵循 [Agy Xmu 项目开发与发布规范](file:///E:/Angent/Antigravity/Agy%20Xmu/AGENTS.md)（`E:\Angent\Antigravity\Agy Xmu\AGENTS.md`）以及共享项目约定 `E:\Angent\Projects\README.md`：

1. **通用开源脱敏铁律**：
   - 严禁包含任何硬件私域标识、账号凭据、私钥、个人代理订阅或内网主机信息；
   - 所有源码与构建脚本必须保持 **LF（`\n`）** 行尾，不得混入 `CRLF`。
2. **Git 与产物隔离**：
   - `dist/`、`backups/`、`exports/`、`tmp/` 与本地测试缓存写进 `.gitignore`，不提交进源码仓库。
   - 每次修改按职责提交，多 Agent 协作前先检查 `git status`。
3. **上线前审核与备份**：
   - 仅在用户明确授权发布后才推送远端仓库或发布 GitHub Release；
   - 发布前须完成三轮检查（改动影响、构建与回归测试、备份与恢复演练）并记录在 `docs/releases/<tag>/review.md`，同时在本地 `backups/<tag>/` 保留发版前可还原归档（如需云端归档严格遵循宿主环境策略）。
   - 未经用户明确指令，禁止主动连接或修改用户的任何实机路由器。
