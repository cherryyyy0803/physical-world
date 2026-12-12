# CodeArts 下一步

已准备：CodeArts Agent 插件、auto-deploy Skill、Python、便携 Git Bash、Terraform。应用基于 develop a669a6f，功能分支 `codex/aurora-huawei-develop` 用于团队试跑，具体步骤见 [队员试跑指南](队员试跑指南.md)。以下工具说明针对 Aurora 本机，队员使用网页不需要安装这些部署工具。

## 在 VS Code 中操作

打开本项目目录，点击 CodeArts 图标或按 Alt+U 打开面板。首次使用时由你完成华为云登录以及必要的服务协议确认。在 CodeArts 新对话或重新加载窗口后，用户目录中的 auto-deploy Skill 应可被发现；本次已核对插件读取的实际技能目录，尚未通过登录后的 UI 验证。

可把这段话发给 CodeArts（仅分析，不创建资源）：

> 使用 auto-deploy Skill 分析当前 physical-world 项目，并阅读 docs/Aurora-部署交接.md。当前是 pnpm 工作区，网页与 API 通过 compose.yaml 一起部署。请优先检查已有 .auto-deploy/preview 中的本地部署计划，确认两个服务、网页端口8080和健康路径/api/health。当前只生成或检查计划，不执行 Terraform apply，不创建、修改或销毁云资源，不读取或展示密钥值。待我确认费用、区域和资源额度后再部署。

如果终端找不到 Bash 或 Terraform，在 PowerShell 中执行以下命令，仅为当前终端加载本地工具：

```powershell
. ../deployment-tools/Use-DeployTools.ps1
./deploy/Plan-Huawei.ps1
```

## 上云前还需要你确认

1. 比赛资源或代金券是否已发放，可用区域、抵扣范围及预算上限。
2. 华为云账号是否实名认证，有没有创建 ECS、EIP、VPC、安全组和密钥对的权限。
3. 在本机终端安全填写 AK/SK；不要发进聊天、截图或 GitHub。CodeArts 登录与 AK/SK 是不同用途：前者使用智能体，后者授权云资源操作。
4. 项目若要真实聊天，还要在部署环境注入模型服务密钥。空密钥只能按演示话术模式验收。

本地计划尚未核实云端库存及价格。预检已确认 Terraform、SSH工具、华为云API及其Terraform镜像网络可用；AK/SK尚未配置。Docker Hub 直连预检超时，正式部署需在目标ECS验证镜像源或使用团队批准的镜像服务。当前机器没有Docker，容器尚未实际构建。
