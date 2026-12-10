# Aurora 部署交接

本次已从 https://github.com/cherryyyy0803/physical-world 拉取代码，并基于 develop 的 a669a6f（2026-12-06）准备功能分支 codex/aurora-huawei-develop。main 仍是旧界面；develop 已合并手绘前端、讨论室界面和上下文调参。功能分支用于团队试跑，尚未合并 main/develop，也没有创建云资源。队员获取方式见 [队员试跑指南](队员试跑指南.md)。

CodeArts Agent 26.11.400 已安装；auto-deploy Skill 已安装在用户目录 ~/.codeartsdoer/skills/auto-deploy，来源提交 971a801。Bash 和 Terraform 使用项目旁 deployment-tools 内的便携工具，不修改系统 PATH。

本机运行 deploy/Plan-Huawei.ps1 可生成本地计划；该脚本只执行 plan-only，不会创建资源。上海一区域（cn-east-3）、2核4GB、40GB SSD、5Mbps 按流量公网与8080网页端口仅为待确认方案。SSH 地址127.0.0.1/32只是离线计划占位，正式部署必须改为操作者公网IP/32。费用、资源可用性、代金券覆盖范围尚未验证。

## 已准备的内容

- Dockerfile：固定 pnpm 12.23.0，构建时执行类型检查、物理测试和网页打包，分别生成 API 和网页镜像。
- compose.yaml：一次启动两个服务，后端健康后再启动网页，服务异常或主机重启后自动恢复，日志轮转。
- deploy/nginx.conf：网页静态托管、/api 转发、SSE 聊天关闭缓冲；API 8787 端口不映射到公网。
- scripts/smoke.mjs：健康检查、首页数据、题目、判题、指令校验、挑战和流式聊天接口检查。
- 修复 HTTP 服务器 IP 演示时 crypto.randomUUID 不可用导致的调参问题。
- 修复 pnpm 构建脚本许可配置，保持依赖锁文件原样。

## 先在自己电脑体验

用 VS Code 打开项目根目录。使用 Node.js 22 或 24，按 package.json 使用 pnpm 12.23.0。

```powershell
npm install --global pnpm@12.23.0
pnpm install --frozen-lockfile
Copy-Item .env.example .env
pnpm dev
```

打开 http://localhost:5173 。终端需要保持运行；Ctrl+C 停止。不填模型密钥时是演示话术模式，手动实验、选择题、规则调参和固定挑战仍可体验。

另开终端检查：

```powershell
pnpm check
pnpm smoke http://localhost:5173 --web
```

## 上云前向负责人获取

1. GitHub 仓库地址、邀请权限、最终部署分支或提交。
2. 已分配的华为云 ECS、系统版本、公网 IP、登录方式、资源负责人和费用安排。
3. 是否要求域名和 HTTPS；是否已有域名与证书；中国大陆站点使用域名时确认备案安排。
4. 模型服务的接口地址和模型名，由负责人在服务器的 .env 中填写密钥。
5. RDS、Redis 是必须实际接入的交付要求，还是可用云服务的举例。

本方案以一台 Linux ECS 和 Docker Engine + Compose v2 为前提，不依赖特定的华为云控制台功能。尚未开通任何收费资源。现有项目未接数据库或 Redis，本包不创建这些资源。

## Linux ECS 部署

建议由团队提供 Ubuntu 22.04/24.04 等 Linux 服务器。先根据系统和团队规范安装 Docker Engine 与 Compose v2。以下命令中的项目目录、IP 和端口按实际资源调整；命令在服务器终端运行。

先确认环境：

```bash
docker version
docker compose version
```

把本包解压到服务器的独立项目目录，进入包含 compose.yaml 的文件夹。拿到 GitHub 后，应以明确的提交为部署来源，再合入本次部署配置。

首次创建环境配置（已有 .env 时保留原配置）：

```bash
cp .env.example .env
chmod 600 .env
```

编辑 .env：

```dotenv
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_API_KEY=
LLM_MODEL=deepseek-chat
PORT=8787
HTTP_PORT=80
```

空密钥表示演示模式。真实模型密钥只填在服务器，不写进源码、Dockerfile 或前端。保持 PORT=8787，Compose 已固定容器内端口。若宿主机 80 已被其他服务占用，改 HTTP_PORT 并同步安全组与访问地址。

```bash
docker compose config --quiet
docker compose up -d --build --wait
docker compose ps
curl --fail http://127.0.0.1/api/health
```

网页访问地址为 http://服务器公网IP/ 。安全组仅按需放行网页端口，SSH 限制为管理人员地址。无需公开 8787 和 5173。使用域名时，由团队现有网关、负载均衡或证书方案配置 HTTPS。

构建需要访问 npm 软件源、Node 与 Nginx 镜像源；真实 AI 需要服务器能访问选定模型接口。若镜像拉取失败，记录错误并使用团队批准的镜像服务。

## 验收

本机有 Node.js 的情况下，通过公网地址运行（替换实际 IP）：

```bash
node scripts/smoke.mjs http://服务器公网IP --web
```

已配置真实模型时，默认跳过收费聊天调用；确认模型配置后显式执行：

```bash
node scripts/smoke.mjs http://服务器公网IP --web --chat
```

随后换一台电脑或手机手工检查：

1. 首页可显示人物、知识主题、搜索和待上线实验提示。
2. 平抛实验开始、暂停、继续、重置、改参数及落地停止。
3. 选择任务并答题，答错不完成，答对进度增加。
4. 在伙伴聊天输入“把初速度调到15”，滑块应实际变为15，射程约30.30m。
5. 运行中改参先确认；“把初速度调到999”应被拒绝。
6. 挑战生成、提交、通过和失败反馈；知识回顾与任务状态一致。
7. 真实模型聊天逐步显示文本，错误可重试；未配置密钥时明确按演示模式验收。

## 更新与排错

```bash
docker compose logs --tail=100 api web
docker compose up -d --build --wait
```

修改 .env 后也要执行第二条命令以重建容器配置。保留上一版源码或 Git 提交，回退时恢复该版本再构建启动。该项目尚无数据库，不涉及数据库迁移。

- 页面空白：检查 web 日志和静态文件构建结果。
- 页面提示连接失败或接口 502：检查 api 健康状态、容器日志和 /api/health。
- 聊天等待到最后一次性出现：确认实际生效的代理关闭 SSE 缓冲，外层网关也需支持流式响应。
- 模型 401/429：确认服务器密钥、额度和模型配置，不在群聊粘贴完整密钥。
- 页面可用但记录丢失：新版进度保存在当前浏览器，检查是否换了浏览器、访问地址或清除了网站数据；存储被禁用时页面会提示无法持久保存。

## 当前不能宣称完成的部分

- develop 已有讨论室界面，通过现有 /api/chat 顺序调用人物；独立 /api/discuss 尚未实现，真实模型、多轮效果及失败行为仍需验收。
- 任务、挑战和A/B对比进度已支持浏览器本地保存；尚无账号云同步或后端会话进度存储。
- 真实模型、限流、外网多设备使用需要在目标环境验证。
- 挑战接口已按服务端原始关卡验证目标与固定条件；公开开放前仍需确认会话隔离与限流。
- 当前电脑没有 Docker，容器构建、Nginx 配置和 Linux 启动尚未实际执行；提供了 CI 工作流用于在有 Docker 的 Linux 环境继续验证。

部署准备完成不等于满足全部 PRD。Aurora 可负责发布和验证，以上功能缺口应与开发负责人对齐归属。
