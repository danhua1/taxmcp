import { z } from "zod";
export const taxSourceIdSchema = z.enum(["chinatax", "mof", "gov", "npc_flk"]);
export const taxDocumentTypeSchema = z.enum(["policy", "notice", "law", "interpretation", "rate", "unknown"]);
export const noticeTypeSchema = z.enum(["announcement", "notice", "interpretation", "all"]);
export const taxTypeSchema = z.enum(["vat", "cit", "pit", "consumption_tax", "tariff", "other"]);
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式应为 YYYY-MM-DD");
export const taxSearchWarningSchema = z.object({
    source: z.string().optional(),
    message: z.string(),
});
export const taxAttachmentSchema = z.object({
    title: z.string(),
    url: z.string(),
});
export const taxSearchResultSchema = z.object({
    title: z.string(),
    source: z.string(),
    sourceId: taxSourceIdSchema,
    sourceDomain: z.string(),
    documentNumber: z.string().nullable(),
    publishDate: z.string().nullable(),
    issuingAuthority: z.string().nullable(),
    url: z.string(),
    summary: z.string(),
    snippet: z.string().nullable(),
    documentType: taxDocumentTypeSchema,
    retrievedAt: z.string(),
});
export const taxSearchInputSchema = {
    query: z.string().min(1).describe("税务政策关键词，例如：研发费用加计扣除最新政策"),
    sources: z.array(taxSourceIdSchema).optional().describe("限定官方来源：chinatax、mof、gov、npc_flk"),
    dateFrom: dateSchema.optional().describe("起始发布日期，格式 YYYY-MM-DD"),
    dateTo: dateSchema.optional().describe("结束发布日期，格式 YYYY-MM-DD"),
    page: z.number().int().min(1).default(1).optional().describe("页码，默认 1"),
    pageSize: z.number().int().min(1).max(20).default(10).optional().describe("每页数量，默认 10，最大 20"),
    includeFullText: z.boolean().default(false).optional().describe("是否抓取详情页正文片段，默认 false"),
};
export const taxNoticeInputSchema = {
    ...taxSearchInputSchema,
    noticeType: noticeTypeSchema.default("all").optional().describe("公告类型：announcement、notice、interpretation、all"),
};
export const taxSearchOutputSchema = {
    query: z.string(),
    sourcesSearched: z.array(taxSourceIdSchema),
    results: z.array(taxSearchResultSchema),
    warnings: z.array(taxSearchWarningSchema),
};
export const taxDocumentInputSchema = {
    url: z.string().url().describe("官方原文链接，必须属于允许的官方域名"),
    includeText: z.boolean().default(true).optional().describe("是否返回正文，默认 true"),
    maxTextLength: z.number().int().min(500).max(20000).default(8000).optional().describe("正文最大长度，默认 8000，最大 20000"),
};
export const taxDocumentOutputSchema = {
    title: z.string(),
    source: z.string(),
    sourceId: taxSourceIdSchema,
    sourceDomain: z.string(),
    documentNumber: z.string().nullable(),
    publishDate: z.string().nullable(),
    issuingAuthority: z.string().nullable(),
    url: z.string(),
    summary: z.string(),
    text: z.string().nullable(),
    attachments: z.array(taxAttachmentSchema),
    retrievedAt: z.string(),
    warnings: z.array(taxSearchWarningSchema),
};
export const taxRateInputSchema = {
    taxType: taxTypeSchema.describe("税种：vat、cit、pit、consumption_tax、tariff、other"),
    query: z.string().optional().describe("补充关键词，例如：软件开发、小型微利企业、运输服务"),
    region: z.string().optional().describe("地区关键词，MVP 阶段用于增强搜索"),
    date: dateSchema.optional().describe("希望查询的适用日期，格式 YYYY-MM-DD"),
    pageSize: z.number().int().min(1).max(20).default(10).optional().describe("返回候选官方依据数量，默认 10，最大 20"),
};
export const taxRateOutputSchema = {
    taxType: taxTypeSchema,
    query: z.string(),
    answer: z.string(),
    officialReferences: z.array(taxSearchResultSchema),
    warnings: z.array(taxSearchWarningSchema),
};
//# sourceMappingURL=tax.js.map