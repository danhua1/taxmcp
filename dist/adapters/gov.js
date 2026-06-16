import { getOfficialSource } from "../config/sources.js";
import { fetchText } from "../utils/fetch.js";
import { createSummary, inferDocumentType, isWithinDateRange, normalizeWhitespace } from "../utils/text.js";
import { extractDocumentInfo, loadDocumentHtml } from "../utils/html.js";
const source = getOfficialSource("gov");
function buildSearchUrl(params) {
    const url = new URL("https://sousuo.www.gov.cn/sousuo/search.shtml");
    url.searchParams.set("code", "17da70961a7");
    url.searchParams.set("dataTypeId", "107");
    url.searchParams.set("searchWord", params.query);
    return url.toString();
}
function parseResults(html, retrievedAt) {
    const results = [];
    const linkPattern = /<a class="title log-anchor"[^>]*title="([^"]+)"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<span class="sourceTime">发布时间：([^<]+)<\/span>/g;
    for (const match of html.matchAll(linkPattern)) {
        const title = normalizeWhitespace(match[1]);
        const url = match[2];
        const publishDate = match[4].replace(/\./g, "-").trim();
        results.push({
            title,
            source: source.name,
            sourceId: source.id,
            sourceDomain: new URL(url).hostname,
            documentNumber: null,
            publishDate,
            issuingAuthority: source.name,
            url,
            summary: createSummary(normalizeWhitespace(match[3]), title, 220),
            snippet: createSummary(normalizeWhitespace(match[3]), title, 120),
            documentType: inferDocumentType(title, match[3]),
            retrievedAt,
        });
    }
    if (results.length > 0) {
        return results;
    }
    const $ = loadDocumentHtml(html);
    $("a.title[href]").each((_, element) => {
        const title = normalizeWhitespace($(element).attr("title") || $(element).text());
        const href = $(element).attr("href")?.trim();
        if (!title || !href) {
            return;
        }
        const wrapperText = normalizeWhitespace($(element).closest("div,li").text());
        const dateMatch = wrapperText.match(/发布时间[:：]?\s*(\d{4}[.-]\d{1,2}[.-]\d{1,2})/);
        results.push({
            title,
            source: source.name,
            sourceId: source.id,
            sourceDomain: new URL(href).hostname,
            documentNumber: null,
            publishDate: dateMatch ? dateMatch[1].replace(/\./g, "-") : null,
            issuingAuthority: source.name,
            url: href,
            summary: createSummary(wrapperText, title, 220),
            snippet: createSummary(wrapperText, title, 120),
            documentType: inferDocumentType(title, wrapperText),
            retrievedAt,
        });
    });
    return results;
}
export const govAdapter = {
    source,
    async search(params) {
        const response = await fetchText(buildSearchUrl(params));
        const retrievedAt = new Date().toISOString();
        const warnings = [];
        const results = parseResults(response.text, retrievedAt).filter((result) => isWithinDateRange(result.publishDate, params.dateFrom, params.dateTo));
        if (results.length === 0) {
            warnings.push({ source: source.name, message: "中国政府网搜索页未返回可解析结果，当前使用 HTML 回退解析。" });
        }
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
            warnings: [],
        };
    },
};
//# sourceMappingURL=gov.js.map