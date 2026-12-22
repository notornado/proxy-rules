# proxy-rules

跨设备统一的分流规则。**规则内容只存在这一处**，各客户端只放引用。

## 文件

| 文件 | 内容 | 建议策略 |
| --- | --- | --- |
| `my-direct.list` | 局域网、极空间 NAS 云服务、特斯拉 API（TeslaMate）、Cloudflare Tunnel、Steam 下载 | `DIRECT` |
| `my-japan.list` | pixiv / DLsite / DMM / ニコニコ动画 等需要日本出口的站点 | 日本节点组（`🗾Japan`） |
| `my-gpt.list` | ChatGPT、Codex、OpenAI API 和部分实时通信地址 | `GPT` → `Proxies` |
| `my-gemini.list` | Gemini、AI Studio、Antigravity 专用接口 | `Gemini` → `Proxies` |
| `my-claude.list` | Claude、Claude Code 和 Anthropic API | `Claude` → 原 `AI` 所选节点 |
| `my-ai-other.list` | Perplexity、微软 Copilot、Chorus、Grok / xAI | `其他 AI` → `Proxies` |
| `my-proxy.list` | Steam 商店 / 社区 / 静态资源；OneDrive 网页入口（DNS 污染）；微软账户页 account.microsoft.com | 主代理组（`Proxies`） |

格式为 Clash `classical` rule-provider：**每行只有匹配条件，不带策略**，同一份文件 Shadowrocket（Surge 语法）也能直接用。

`my-direct.list` 里的条目决定了 NAS 开启 TUN 之后哪些流量不被劫持，删改前请确认：
极空间远程访问、TeslaMate 抓车辆数据、cloudflared 隧道都依赖它。

## Raw URL

```
https://raw.githubusercontent.com/notornado/proxy-rules/main/my-direct.list
https://raw.githubusercontent.com/notornado/proxy-rules/main/my-japan.list
https://raw.githubusercontent.com/notornado/proxy-rules/main/my-gpt.list
https://raw.githubusercontent.com/notornado/proxy-rules/main/my-gemini.list
https://raw.githubusercontent.com/notornado/proxy-rules/main/my-claude.list
https://raw.githubusercontent.com/notornado/proxy-rules/main/my-ai-other.list
https://raw.githubusercontent.com/notornado/proxy-rules/main/my-proxy.list
```

## 各客户端怎么引用

### Clash Verge Rev（Mac / PC）

见 [Verge 操作步骤](verge/README.md)。先记下原 `AI` 节点，合并 Merge、Groups、Rules 和 Script 后一起应用。首次选回 Claude 节点。只更新列表不会创建策略组。

### mihomo

定义七个 `rule-providers` 和四个可手选的 AI 业务组，可参考 [Merge](verge/merge.yaml) 和 [Groups](verge/groups.yaml) 的 `prepend` 内容。保留局域网直连，按下列顺序插在订阅规则前面。将订阅中旧 `AI` 目标改为 `其他 AI`，Claude 进程改为 `Claude`。确认没有残留依赖再移除旧组。为 Claude 选回原节点。

```yaml
- RULE-SET,my-direct,DIRECT
- RULE-SET,my-japan,🗾Japan
- RULE-SET,my-gpt,GPT
- RULE-SET,my-gemini,Gemini
- RULE-SET,my-claude,Claude
- RULE-SET,my-ai-other,其他 AI
- RULE-SET,my-proxy,Proxies
```

首次启动前把七份 `.list` 预先放到配置目录的 `ruleset/` 下。各端的 `Proxies` 可独立选节点。共享的 Google 登录、通用云服务等沿用各端原有规则，并非进程内全部流量都走同一组。

### Stash（iPhone）

用 Safari 打开下面的链接安装覆写（规则集 + 公共 DNS 都在里面），然后在覆写列表里启用：

```
https://link.stash.ws/install-override/raw.githubusercontent.com/notornado/proxy-rules/main/stash/override.stoverride
```

已有安装请更新并启用 [覆写](stash/override.stoverride)。要求订阅包含 `Proxies` 和 `AI`，且未定义同名的四个新组。Stash 前插规则，原 `AI` 仍可见。Claude 首项借用它的选择，建议直接选回原节点，以便以后独立切换。检查其余三组首选 `Proxies`。

### Shadowrocket（iPhone / iPad）

先按表中策略建立四个手选组。配置 → 规则 → 添加规则集，按上面的七条顺序指定目标，放在通用分流规则之前，再手动更新一次。

## DNS：节点入口域名必须按订阅的方式解析

Nexitally 订阅自带两样东西：一段 `hosts:`（节点入口域名 → 别名域名）和一组私有 DoH（地址末尾带账号 ID）。
别名经私有 DoH 解析，得到的才是可用的入口 IP。同一个域名用公共 DNS（阿里、腾讯）查，
返回的是另一组入口 IP，其中一部分连不上。

经过：

- 2026-10-22：一次拉订阅拿到的 DoH 地址少了 ID，服务器回 404，所有域名解析失败。
  为此把各客户端的 DNS 统一换成了公共 DNS。
- 2026-11-16 ~ 17：凡是用公共 DNS 解析入口的设备，美国 / 日本 / 加拿大节点全部超时；
  没换 DNS 的设备一直正常。Verge 上的 DNS 覆盖因此撤回。

现在各端的做法：

| 客户端 | DNS |
| --- | --- |
| Verge（Mac / PC） | **不覆盖**，沿用订阅自带的 `dns:` 和 `hosts:`。[`verge/merge.yaml`](verge/merge.yaml) 里不要加 `dns:` |
| NAS mihomo | 自己写的 DNS（阿里 / 腾讯），但节点入口域名单独处理：顶层加订阅的 `hosts:`，`proxy-server-nameserver` 指回自己的 DNS 监听，`nameserver-policy` 让入口域名后缀走私有 DoH。只写在 NAS 的 `config.yaml` 里 |
| Stash（iPhone） | 仍用 [`stash/override.stoverride`](stash/override.stoverride) 里的公共 DNS（2026-11-17 实测节点正常，未改） |

注意：

- 私有 DoH 地址带账号 ID，和订阅 URL 一样是凭据，**不进本仓库**。
- mihomo 内部解析节点域名时，`hosts:` 里"域名 → 域名"的别名不生效，只有经过 DNS 监听端口的查询才会展开别名。
  所以 `proxy-server-nameserver` 要写成指向自己监听地址的 `udp://…`（订阅原配置就是这个写法）。
- 排查"某几个地区的节点全挂"时，先看各端实际拨号的入口 IP 是否一致，不要先假设机场故障。

## 公开修改边界

- 仅发布可公开的规则、客户端片段和必要说明。禁止上传订阅、私有 DNS 地址、密钥、个人身份信息、设备清单或原始配置。
- 已配置定时更新的客户端可拉取列表内容。更改分组、引用关系或覆写文件时，需在对应客户端更新。
- 提交前用 `git status --short -uall` 清点改动与新增文件，检查 `git diff` 和新增文件全文。逐个暂存后复核 `git diff --cached` 与 `git diff --cached --check`。忽略规则无法保护已跟踪内容。
- 遇到不明改动或冲突，保留现场。推送前展示全部待发布差异及影响，获得维护者明确确认后才推送。
