import { getOfficialSource } from "../config/sources.js";
import { fetchText } from "../utils/fetch.js";
import { createSummary, extractPublishDate, inferDocumentType, isWithinDateRange, normalizeWhitespace } from "../utils/text.js";
import { extractDocumentInfo, loadDocumentHtml } from "../utils/html.js";
const source = getOfficialSource("mof");
function buildFormBody(params) {
    const body = new URLSearchParams();
    body.set("channelid", "295890");
    body.set("searchscope", "doctitle");
    body.set("orderby", "-PUBORDER,-DOCRELTIME");
    body.set("andsen", params.query);
    return body;
}
function parseResults(html, baseUrl, retrievedAt) {
    const $ = loadDocumentHtml(html);
    const results = [];
    $("dt a[href]").each((_, element) => {
        const title = normalizeWhitespace($(element).text());
        const href = $(element).attr("href")?.trim();
        if (!title || !href) {
            return;
        }
        const containerText = normalizeWhitespace($(element).closest("dl,div,li").text());
        const publishDate = extractPublishDate(containerText);
        const url = new URL(href, baseUrl).toString();
        results.push({
            title,
            source: source.name,
            sourceId: source.id,
            sourceDomain: new URL(url).hostname,
            documentNumber: null,
            publishDate,
            issuingAuthority: source.name,
            url,
            summary: createSummary(containerText, title, 220),
            snippet: createSummary(containerText, title, 120),
            documentType: inferDocumentType(title, containerText),
            retrievedAt,
        });
    });
    return results;
}
export const mofAdapter = {
    source,
    async search(params) {
        const response = await fetchText("https://search.mof.gov.cn/was5/web/search", {
            method: "POST",
            headers: { "content-type": "application/x-www-form-urlencoded" },
            body: buildFormBody(params).toString(),
        });
        const retrievedAt = new Date().toISOString();
        const warnings = [];
        const results = parseResults(response.text, response.url, retrievedAt).filter((result) => isWithinDateRange(result.publishDate, params.dateFrom, params.dateTo));
        if (results.length === 0) {
            warnings.push({ source: source.name, message: "财政部搜索页未返回可解析结果，建议缩短关键词或改用政策文号。" });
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
//# sourceMappingURL=mof.js.map