# Tax Search MCP

一个面向税务场景的 MCP Server，用于实时搜索国家税务总局、财政部、中国政府网、国家法律法规数据库等官方公开站点，为大模型返回最新税务政策、公告、税率依据和原文链接。

## 设计原则

- 不存储业务数据
- 不建立知识库
- 不维护向量数据库
- 实时搜索官方来源
- 返回原文链接与摘要
- 结果以官方原文为准

## 官方来源

- 国家税务总局：`https://www.chinatax.gov.cn`
- 财政部：`https://www.mof.gov.cn`
- 中国政府网：`https://www.gov.cn`
- 国家法律法规数据库：`https://flk.npc.gov.cn`

## MCP Tools

### `search_tax_policy`

搜索税务政策、法规和通知。

输入示例：

```json
{
  "query": "研发费用加计扣除最新政策"
}
```

### `search_tax_notice`

搜索税务公告、通知、政策解读。

输入示例：

```json
{
  "query": "最近增值税公告",
  "dateFrom": "2026-05-01"
}
```

### `get_tax_document`

抓取官方原文页面。

输入示例：

```json
{
  "url": "https://www.chinatax.gov.cn/xxx/content.html"
}
```

### `search_tax_rate`

搜索税率相关官方依据。

输入示例：

```json
{
  "taxType": "vat",
  "query": "软件开发"
}
```

## 本地开发

```bash
npm install
npm run build
npm run dev:stdio
npm run dev:http
```

## Claude Desktop 配置示例

```json
{
  "mcpServers": {
    "tax-search": {
      "command": "node",
      "args": ["/absolute/path/to/tax/dist/cli.js", "stdio"]
    }
  }
}
```

## 限制

- 当前版本主要依赖官方 HTML 搜索页和详情页解析，部分站点结果可能不完整。
- 国家法律法规数据库首页为前端应用，MVP 使用回退解析，法规检索能力有限。
- `search_tax_rate` 返回的是官方依据和谨慎摘要，不构成税务意见。
- 税率适用需结合纳税人身份、地区、业务类型和执行期限，以官方原文及主管税务机关口径为准。
