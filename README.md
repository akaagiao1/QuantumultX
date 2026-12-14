# QuantumultX

> [!TIP]
> 自用维护（基于 [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX)），已同步至 **Quantumult X 1.9.1 / TestFlight 1.10.0（build 977）** 与上游解析器（2026-12-10）。  
> 更新日期：2026-12-14

## 快速使用

1. 在 `[general]` 中配置资源解析器与节点地理信息脚本（均指向本仓库 `main` 分支）：

   ```ini
   resource_parser_url = https://raw.githubusercontent.com/akaagiao1/QuantumultX/main/Scripts/resource-parser.js
   geo_location_checker = http://ip-api.com/json/?lang=zh-CN, https://raw.githubusercontent.com/akaagiao1/QuantumultX/main/Scripts/IP_API.js
   ```

2. 在 `[server_remote]` 中为订阅开启 `opt-parser=true`，保存后刷新资源：

   ```ini
   https://example.com/sub, tag=我的订阅, opt-parser=true, enabled=true
   ```

## 资源解析器说明

- **Hysteria 2（build 965+）**（[官方公告](https://t.me/QuanXNews/447)）：支持 `hy2://` / `hysteria2://`（含 Base64 订阅）、Clash/Mihomo、Surge、Loon 与原生 `hysteria2=`。支持 TLS 验证（含 `tls-verification=<domain>` 与 SHA-256 指纹冲突处理）、Salamander 混淆（密钥不少于 4 字节）、下载带宽、单个或逗号分隔的多端口/多段端口跳跃（如 `port-hopping=443,20000-50000`、`port-hopping-interval` 5–3600 秒）以及原生无方括号 IPv6。Realm 无法转换。
- **Hysteria 2 Gecko（build 969+）**（[官方公告](https://t.me/QuanXNews/452)）：支持原生 `gecko-password`、分享链接 `obfs=gecko&obfs-password=…` 与 Clash/Mihomo/Loon 的 Gecko 混淆。密钥不少于 4 字节且不能与 `salamander-password` 同时设置；自定义 Gecko 报文大小无法转换。旧版自动跳过 Gecko 节点并保留其他节点。
- **mieru（build 968+）**（[官方公告](https://t.me/QuanXNews/451)）：原生 `mieru=` 支持 TCP、TLS 与 REALITY，UDP 中继需同时开启 `udp-relay=true, udp-over-tcp=true`（仅限 mieru 自带 UoT，`sp.v1`/`sp.v2` 无效）。订阅支持单端口 TCP 的 `mierus://`（含 Base64）、Clash/Mihomo 与 Loon 节点；完整 `mieru://` 客户端配置、UDP 传输或端口范围会跳过并提示。
- **通用增强**：同步上游 AnyTLS URI 密码单次解码修复、Loon / Surge / Shadowrocket / Stash / v2rayN 兼容增强、302/307 重写 Telegram 深链支持、build 918+ 可视化参数编辑、build 921+ 自动 UA 重试、build 950+ 规则行首说明 `{# note #}` 与 build 951+ 本地/iCloud 路径 `#参数`。

原生节点示例（填入 `[server_local]` 并替换为实际地址与凭据）：

```ini
hysteria2=example.com:443, password=pwd, tls-host=example.com, tls-verification=true, udp-relay=true, tag=HY2
hysteria2=example.com:443, password=pwd, port-hopping=443,20000-50000, port-hopping-interval=30, tls-host=apple.com, tls-verification=true, udp-relay=true, tag=HY2-Hop
hysteria2=example.com:443, password=pwd, gecko-password=obfskey, tls-host=apple.com, tls-verification=true, udp-relay=true, tag=HY2-Gecko
mieru=example.com:8964, username=name, password=pwd, fast-open=false, udp-relay=true, udp-over-tcp=true, tag=mieru-01
```

## 配置模板与脚本（1.9.0 – 1.10.0 TF build 977）

- **配置模板（[QuantumultX_Profiles.conf](QuantumultX_Profiles.conf)）**：已对齐官方 `sample.conf`（v1.9.0 build 973）、正式版 1.9.1 与 TF 1.10.0（build 975–977）——移除已下线的 `reflected_routes` 模板项（1.9.1 / TF 976 移除，TF 977 起 iOS 静默忽略以免跨设备同步报错），并同步 `udp_drop_list`（返回 ICMP 端口不可达）、`tls-verification`、Hysteria 2、mieru 与 DNS 叠加并发说明。
- **地理信息脚本（`Scripts/IP*.js`）**：全部 7 个 `geo_location_checker` 脚本均已支持 build 955+ `$environment.params`（在 `subtitle` 前展示被测节点 tag，并保留 `typeof` 旧版兼容守卫）。

## sing-box 节点双向转换（仅转换 outbounds）

只转换节点（分流、重写、MITM、脚本无等价物，不转），目标兼容官方 sing-box 1.15：

- **订阅 → sing-box（Node）**：在链接后加 `#singbox=1`（outbounds 数组）或 `#singbox=full`（最小完整配置），通过包装脚本运行解析器（仅 Node 下生效，QuanX 内刷新订阅仍返回 QuanX 行）：

  ```bash
  node Scripts/singbox-from-subscription.js my-sub.txt --full --out singbox.json
  sing-box check -c singbox.json
  ```

- **原生行 → sing-box（Node）**：直接转换 `[server_local]` 原生节点行：

  ```bash
  node Scripts/quanx-to-singbox.js my-nodes.conf --full --out singbox.json
  ```

- **sing-box JSON → QuanX（QuanX 内直接可用）**：订阅内容为 sing-box JSON（含 `outbounds` 的对象或出站数组）时自动识别，也可加 `#type=singbox` 强制指定，直接输出 QuanX 原生行。
- **转换范围**：支持 `hysteria2`（含 Salamander/Gecko、单段及多端口/多段端口跳跃、下载带宽）、VLESS（Reality/Vision、ws/wss/http）、Trojan、VMess（AEAD）、Shadowsocks（AEAD / 2022-blake3，含 obfs-local / v2ray-plugin）、SOCKS5、HTTP、AnyTLS。自动跳过并提示原因：`direct`/`block`/`selector`/`urltest`、`mieru`（官方 sing-box 无此出站）、VLESS Encryption、ShadowsocksR、旧流式加密 SS、VMess `aead=false`、SOCKS5 over TLS、hy2 `realm` 与自定义 Gecko 报文大小、grpc/quic 等无等价传输；仅给 `server_ports` 时首连端口取首段起点，丢弃 `hop_interval_max` 与 `alpn`。

## 测试

```bash
node tests/hysteria2.test.js
node tests/mieru.test.js
node tests/singbox-converter.test.js
node tests/singbox-parser.test.js
node tests/singbox-reverse.test.js
node tests/geo-location.test.js
```

---

[解析器源码](Scripts/resource-parser.js) · [完整配置示例](QuantumultX_Profiles.conf) · [sing-box 转换脚本](Scripts/quanx-to-singbox.js)

上游解析器反馈：[@ShawnKOP_Parser_Bot](https://t.me/ShawnKOP_Parser_Bot) · 频道：https://t.me/QuanX_API
