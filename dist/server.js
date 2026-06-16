import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { taxDocumentInputSchema, taxDocumentOutputSchema, taxNoticeInputSchema, taxRateInputSchema, taxRateOutputSchema, taxSearchInputSchema, taxSearchOutputSchema, } from "./schemas/tax.js";
import { getTaxDocumentByUrl } from "./services/documentService.js";
import { searchTaxRate } from "./services/rateService.js";
import { searchTaxContent } from "./services/searchService.js";
function toTextContent(data) {
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(data, null, 2),
            },
        ],
    };
}
export function createServer() {
    const server = new McpServer({
        name: "tax-search-mcp",
        version: "0.1.0",
    });
    server.registerTool("search_tax_policy", {
        description: "实时搜索国家税务总局、财政部、中国政府网和国家法律法规数据库的税务政策、法规和通知",
        inputSchema: taxSearchInputSchema,
        outputSchema: taxSearchOutputSchema,
    }, async ({ query, sources, dateFrom, dateTo, page, pageSize, includeFullText }) => {
        const structuredContent = await searchTaxContent({
            query,
            sources,
            dateFrom,
            dateTo,
            page,
            pageSize,
            includeFullText,
            documentType: "policy",
        });
        return {
            ...toTextContent(structuredContent),
            structuredContent,
        };
    });
    server.registerTool("search_tax_notice", {
        description: "实时搜索最近税务公告、通知和政策解读",
        inputSchema: taxNoticeInputSchema,
        outputSchema: taxSearchOutputSchema,
    }, async ({ query, sources, dateFrom, dateTo, page, pageSize, includeFullText, noticeType }) => {
        const structuredContent = await searchTaxContent({
            query,
            sources,
            dateFrom,
            dateTo,
            page,
            pageSize,
            includeFullText,
            noticeType,
            documentType: "notice",
        });
        return {
            ...toTextContent(structuredContent),
            structuredContent,
        };
    });
    server.registerTool("get_tax_document", {
        description: "抓取官方税务政策原文，返回标题、文号、发布日期、正文和附件链接",
        inputSchema: taxDocumentInputSchema,
        outputSchema: taxDocumentOutputSchema,
    }, async ({ url, includeText, maxTextLength }) => {
        const structuredContent = await getTaxDocumentByUrl(url, includeText, maxTextLength);
        return {
            ...toTextContent(structuredContent),
            structuredContent,
        };
    });
    server.registerTool("search_tax_rate", {
        description: "实时搜索官方税率依据，返回税率相关政策、法规和公告链接",
        inputSchema: taxRateInputSchema,
        outputSchema: taxRateOutputSchema,
    }, async ({ taxType, query, region, date, pageSize }) => {
        const structuredContent = await searchTaxRate({ taxType, query, region, date, pageSize });
        return {
            ...toTextContent(structuredContent),
            structuredContent,
        };
    });
    return server;
}
export const toolSchemas = {
    taxSearchOutput: z.object(taxSearchOutputSchema),
    taxDocumentOutput: z.object(taxDocumentOutputSchema),
    taxRateOutput: z.object(taxRateOutputSchema),
};
//# sourceMappingURL=server.js.map