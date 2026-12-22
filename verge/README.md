# Clash Verge Rev 怎么配

使用以下四种增强配置，分别处理规则提供器、匹配顺序、分组和订阅兼容。

| 类型 | 语法 | 放什么 |
| --- | --- | --- |
| Merge | 普通 YAML 顶层键，直接深合并 | `rule-providers`（规则集的下载地址）。**不要放 `dns`**，原因见仓库根目录 README 的 DNS 一节 |
| Rules | `prepend:` / `append:` / `delete:` | 七条 `RULE-SET`，依次匹配直连、日本、GPT、Gemini、Claude、其他 AI、通用代理 |
| Groups | `prepend:` / `append:` / `delete:` | 四个 AI 业务组及 `🗾Japan` |
| Script | `main(config, profileName)` | 将旧 AI 目标迁到其他 AI，Claude 进程保留在 Claude，移除旧组 |

**踩过的坑**：在 Merge 里写 `prepend-rules:` / `prepend-proxy-groups:` **不生效**——
Verge 不认这两个键，会把它们原样留在生成的配置顶层，mihomo 直接忽略。
表现是规则集能下载（日志里有 ruleCount），但 `🗾Japan` 组不存在、RULE-SET 也没进规则表。

## 操作步骤

1. 备份当前订阅的四个扩展，记下 `AI` 选中的节点。检查有 `Proxies`，且没有同名新组、其他组引用 `AI` 或嵌套策略依赖。
2. 合并 [Merge](merge.yaml)、[Groups](groups.yaml)、[Rules](rules.yaml)，再应用 [Script](script.js)。已有脚本时只加入 `splitAI` 函数，在原 `main` 开头调用 `splitAI(config);`，保留其余逻辑。
3. 对订阅点「使用」。将 `Claude` 选为原节点，`GPT`、`Gemini`、`其他 AI` 保持 `Proxies`。若需要回退，恢复四项备份、重新「使用」并检查旧组。
4. 新建连接，检查 `chatgpt.com`、`cloudcode-pa.googleapis.com`、`claude.ai`、`perplexity.ai` 分别命中四组。节点延迟只反映连通性，另行核对实际对话。

## 验证方法

Verge 的「连接」面板里访问 `store.steampowered.com`，命中规则应显示 `RULE-SET my-proxy`；
访问 `pixiv.net` 应显示 `RULE-SET my-japan`，出口是 `🗾Japan` 组里的日本节点。

## 关于「更新失败 - the remote profile data is invalid yaml」

Nexitally 平时关闭订阅获取，要在会员后台开一个 10 分钟窗口才拉得到，否则返回一段中文提示，
Verge 当成坏 YAML 就报这个错。**不影响已经下载好的节点**，也不影响增强配置生效。
只有想更新节点列表时才需要去后台开窗口。
