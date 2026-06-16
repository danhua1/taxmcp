import { getSourceByHostname } from "../config/sources.js";
import { assertOfficialUrl } from "../utils/fetch.js";
import { TaxMcpError } from "../utils/errors.js";
import { chinataxAdapter } from "../adapters/chinatax.js";
import { mofAdapter } from "../adapters/mof.js";
import { govAdapter } from "../adapters/gov.js";
import { npcFlkAdapter } from "../adapters/npcFlk.js";
const adapterBySource = {
    chinatax: chinataxAdapter,
    mof: mofAdapter,
    gov: govAdapter,
    npc_flk: npcFlkAdapter,
};
export async function getTaxDocumentByUrl(url, includeText = true, maxTextLength = 8000) {
    const { url: parsedUrl, source } = assertOfficialUrl(url);
    const resolvedSource = getSourceByHostname(parsedUrl.hostname) ?? source;
    const adapter = adapterBySource[resolvedSource.id];
    if (!adapter) {
        throw new TaxMcpError("未找到对应官方来源的文档解析器");
    }
    const document = await adapter.fetchDocument(parsedUrl.toString());
    if (!includeText) {
        return { ...document, text: null };
    }
    return {
        ...document,
        text: document.text ? document.text.slice(0, maxTextLength) : null,
    };
}
//# sourceMappingURL=documentService.js.map