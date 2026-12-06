# 订单大屏 · 通过 MCP 接数据

大屏不直连任何订单系统。它接收一段 JSON，而这段 JSON 由 Agent 从 MCP 工具取回后原样写进回复。这样接哪个 MCP 都行，换系统不用改插件。

## 使用方式

三步，全在对话里完成。

**第一步：让 Agent 查 MCP**

用你已配置的 MCP 工具查订单，例如：

```
用 orders MCP 查 2026-12-01 到 2026-12-05 的每日订单汇总
```

Agent 会调用 MCP，拿回一组行。

**第二步：Agent 把行写进 `orders` 围栏**

```orders
{
  "label": "2026-12-01 至 2026-12-05",
  "source": "orders MCP · daily_summary",
  "days": [
    {"date": "2026-12-01", "orders": 1200, "paid": 1160, "failed": 40, "refunded": 30, "gmv": 312000},
    {"date": "2026-12-02", "orders": 1350, "paid": 1300, "failed": 50, "refunded": 35, "gmv": 348000}
  ],
  "channels": [
    {"name": "自营商城", "orders": 1600, "gmv": 420000, "refundRate": 0.03}
  ],
  "regions": [
    {"name": "华东", "orders": 1500, "gmv": 400000, "refundRate": 0.03, "deliveryRate": 0.97, "change": 2.4}
  ]
}
```

**第三步：卡片出现**

回复里直接出现大屏：四项指标、趋势、渠道、失败原因、区域、分析。所有数字都从你给的行算出来，不是演示数据。

## 字段契约

只有 `days` 是必需的。其余都可省略，省略的部分不画。

| 字段 | 必需 | 含义 | 可接受的别名 |
|---|---|---|---|
| `label` | 否 | 窗口标签，显示在标题下 | — |
| `source` | 否 | 数据来源，显示在标签后 | — |
| `days` | **是** | 每日行，至少一行 | `daily` |
| `days[].date` | **是** | ISO 日期 | `day` |
| `days[].orders` | 否 | 下单数 | `orderCount`, `count` |
| `days[].paid` | 否 | 支付数，默认等于 `orders` | `paidOrders` |
| `days[].failed` | 否 | 失败数，默认 `orders - paid` | `failedOrders` |
| `days[].refunded` | 否 | 退款数 | `refundOrders` |
| `days[].gmv` | 否 | 成交额 | `amount`, `revenue` |
| `channels[].name` | **是** | 渠道名 | `channel` |
| `channels[].refundRate` | 否 | 退款率，0–1 或 0–100 | `refunded` |
| `regions[].name` | **是** | 区域名 | `region` |
| `regions[].deliveryRate` | 否 | 履约率，默认 1 | `delivered` |
| `regions[].change` | 否 | 环比，百分数 | `growth` |

日期按升序排列，读入时会自动排序。

## 三种输入的结果

| 围栏内容 | 卡片 |
|---|---|
| 合法 JSON，含 `days` | 用你的数据画真实大屏 |
| 空 | 画内置演示数据（标题标「演示数据」） |
| 不是合法 JSON，或缺少 `days` | 顶部显示红框说明原因，下方仍画演示数据 |

第三种是故意的：回复不能白屏，所以读失败也留一张可看的图，同时把原因说清楚。

## 为什么不用直连接口

| 方式 | 换后端要改什么 |
|---|---|
| 插件直连 HTTP 接口 | 改代码：地址、认证、字段映射 |
| MCP + `orders` 围栏 | 什么都不用改，Agent 换个 MCP 工具即可 |

字段别名已经覆盖常见命名，所以同一个 MCP 换一套列名也多半能直接读。

## 限制

- 大屏只画**已经取回的行**。它不会自己再查一次，所以「切周期」按钮在真实数据下会隐藏——数据就是那个窗口。
- 分析段的所有结论都从 `days` 推导；`channels` 和 `regions` 若省略，对应面板不出现。
- 失败原因按固定比例拆分，因为 MCP 的日汇总通常不含原因维度。若你的工具能给出失败原因，可直接在 `days` 外另附一段，现版本尚未读取。