import * as cheerio from "cheerio";
import { extractDocumentNumber, extractIssuingAuthority, extractPublishDate, normalizeWhitespace, truncateText } from "./text.js";
function cleanText(value) {
    return normalizeWhitespace(value.replace(/ /g, " "));
}
export function loadDocumentHtml(html) {
    return cheerio.load(html);
}
export function extractTitle($) {
    const h1 = cleanText($("h1").first().text());
    if (h1) {
        return h1;
    }
    const title = cleanText($("title").first().text());
    return title || "";
}
export function extractMetaDescription($) {
    const description = $("meta[name='description']").attr("content");
    return description ? cleanText(description) : "";
}
export function extractBodyText($) {
    const mainSelectors = ["article", ".TRS_Editor", ".content", ".article-content", ".articleCon", ".detail-content", ".art-con"];
    for (const selector of mainSelectors) {
        const text = cleanText($(selector).first().text());
        if (text.length > 120) {
            return text;
        }
    }
    return cleanText($("body").text());
}
export function extractAttachments($, baseUrl) {
    const attachments = [];
    $("a[href]").each((_, element) => {
        const href = $(element).attr("href")?.trim();
        if (!href) {
            return;
        }
        if (!/\.(pdf|docx?|xlsx?|pptx?|zip|rar)$/i.test(href) && !/download|attachment|fj|wj|upfile/i.test(href)) {
            return;
        }
        const title = cleanText($(element).text()) || href.split("/").pop() || href;
        try {
            attachments.push({ title, url: new URL(href, baseUrl).toString() });
        }
        catch {
            // ignore invalid attachment url
        }
    });
    return attachments.slice(0, 10);
}
export function extractDocumentInfo(html, baseUrl) {
    const $ = loadDocumentHtml(html);
    const title = extractTitle($);
    const bodyText = extractBodyText($);
    const combined = `${title}\n${extractMetaDescription($)}\n${bodyText}`;
    return {
        title,
        bodyText,
        documentNumber: extractDocumentNumber(combined),
        publishDate: extractPublishDate(combined),
        issuingAuthority: extractIssuingAuthority(combined),
        summary: truncateText(extractMetaDescription($) || bodyText, 420),
        attachments: extractAttachments($, baseUrl),
    };
}
export function extractSearchResults(html, baseUrl) {
    const $ = loadDocumentHtml(html);
    const candidates = [];
    $("a[href]").each((_, element) => {
        const href = $(element).attr("href")?.trim();
        const text = cleanText($(element).text());
        if (!href || !text || text.length < 4) {
            return;
        }
        if (/^(javascript:|#|mailto:|tel:)/i.test(href)) {
            return;
        }
        if (!/\.(htm|html)$/i.test(href) && !/\/content\//i.test(href) && !/\/article\//i.test(href) && !/\/node\//i.test(href)) {
            return;
        }
        let url = href;
        try {
            url = new URL(href, baseUrl).toString();
        }
        catch {
            return;
        }
        const parentText = cleanText($(element).parent().text());
        candidates.push({
            title: text,
            url,
            summary: truncateText(parentText || text, 180),
            publishDate: extractPublishDate(parentText),
        });
    });
    return candidates.slice(0, 20);
}
//# sourceMappingURL=html.js.map