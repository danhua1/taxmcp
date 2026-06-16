import { getOfficialSource } from "../config/sources.js";
import { fetchText } from "../utils/fetch.js";
import { createSummary, inferDocumentType } from "../utils/text.js";
import { extractDocumentInfo, extractSearchResults } from "../utils/html.js";
const source = getOfficialSource("npc_flk");
function buildSearchUrl(params) {
    const url = new URL("https://flk.npc.gov.cn/");
    url.searchParams.set("keyword", params.query);
    return url.toString();
}
export const npcFlkAdapter = {
    source,
    async search(params) {
        const warnings = [
            {
                source: source.name,
                message: "国家法律法规数据库当前以前端应用为主，MVP 使用首页和详情页 HTML 回退解析，结果可能不完整。",
            },
        ];
        const response = await fetchText(buildSearchUrl(params));
        const retrievedAt = new Date().toISOString();
        const results = extractSearchResults(response.text, response.url).map((item) => ({
            title: item.title,
            source: source.name,
            sourceId: source.id,
            sourceDomain: new URL(item.url).hostname,
            documentNumber: null,
            publishDate: item.publishDate,
            issuingAuthority: source.name,
            url: item.url,
            summary: createSummary(item.summary, item.title, 220),
            snippet: item.summary || null,
            documentType: inferDocumentType(item.title, item.summary),
            retrievedAt,
        }));
        return { results, warnings };
    },
    async fetchDocument(url) {
        const response = await fetchText(url);
        const info = extractDocumentInfo(response.text, response.url);
        return {
            title: info.title,
            source: source.name,
            sourceId: source.id,
            sourceDomain: new URL(response.url).hostname,
            documentNumber: info.documentNumber,
            publishDate: info.publishDate,
            issuingAuthority: info.issuingAuthority ?? source.name,
            url: response.url,
            summary: createSummary(info.summary || info.bodyText, undefined, 320),
            text: info.bodyText,
            attachments: info.attachments,
            retrievedAt: new Date().toISOString(),
            warnings: [
                {
                    source: source.name,
                    message: "法规库详情页可能由前端动态渲染，如正文为空请直接打开原文链接核对。",
                },
            ],
        };
    },
};
//# sourceMappingURL=npcFlk.js.map