import { getOfficialSource } from "../config/sources.js";
import type { TaxDocument, TaxSearchParams, TaxSearchResult, TaxSearchWarning } from "../types.js";
import { fetchText } from "../utils/fetch.js";
import { createSummary, inferDocumentType, isWithinDateRange } from "../utils/text.js";
import { extractDocumentInfo, extractSearchResults } from "../utils/html.js";
import type { SearchAdapter } from "./types.js";

const source = getOfficialSource("chinatax");

function buildSearchUrl(params: TaxSearchParams) {
  const url = new URL("https://www.chinatax.gov.cn/search5/html/searchResult.html");
  url.searchParams.set("siteCode", "bm29000002");
  url.searchParams.set("searchWord", params.query);
  url.searchParams.set("searchSource", "0");
  return url.toString();
}

function normalizeResults(items: ReturnType<typeof extractSearchResults>, retrievedAt: string): TaxSearchResult[] {
  return items.map((item) => ({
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
}

export const chinataxAdapter: SearchAdapter = {
  source,
  async search(params) {
    const warnings: TaxSearchWarning[] = [];
    const response = await fetchText(buildSearchUrl(params));
    const retrievedAt = new Date().toISOString();
    const results = normalizeResults(extractSearchResults(response.text, response.url), retrievedAt).filter((result) =>
      isWithinDateRange(result.publishDate, params.dateFrom, params.dateTo),
    );

    if (results.length === 0) {
      warnings.push({ source: source.name, message: "国家税务总局搜索页未返回可解析结果，建议查看原文链接或改用更具体关键词。" });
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
    } satisfies TaxDocument;
  },
};
