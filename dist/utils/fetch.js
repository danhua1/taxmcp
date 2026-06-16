import { setTimeout as delay } from "node:timers/promises";
import iconv from "iconv-lite";
import { UnsafeUrlError } from "./errors.js";
import { getSourceByHostname } from "../config/sources.js";
const userAgent = "tax-search-mcp/0.1.0";
const timeoutMs = 12000;
const maxRedirects = 5;
const maxResponseBytes = 3 * 1024 * 1024;
function isPrivateIp(hostname) {
    return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|::1)$/i.test(hostname);
}
export function assertOfficialUrl(rawUrl) {
    const url = new URL(rawUrl);
    if (!/^https?:$/.test(url.protocol)) {
        throw new UnsafeUrlError("仅允许 http/https 官方链接");
    }
    if (isPrivateIp(url.hostname)) {
        throw new UnsafeUrlError("不允许访问本地或内网地址");
    }
    const source = getSourceByHostname(url.hostname);
    if (!source) {
        throw new UnsafeUrlError("仅允许国家税务总局、财政部、中国政府网和国家法律法规数据库官方域名");
    }
    return { url, source };
}
async function readWithLimit(response) {
    const reader = response.body?.getReader();
    if (!reader) {
        return new Uint8Array();
    }
    const chunks = [];
    let size = 0;
    while (true) {
        const { done, value } = await reader.read();
        if (done) {
            break;
        }
        if (!value) {
            continue;
        }
        size += value.byteLength;
        if (size > maxResponseBytes) {
            throw new Error("响应内容过大，已截断");
        }
        chunks.push(value);
    }
    const merged = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return merged;
}
function decodeBody(buffer, contentType) {
    const charsetMatch = contentType?.match(/charset=([^;]+)/i);
    const charset = charsetMatch?.[1]?.trim().toLowerCase();
    if (charset && charset !== "utf-8" && charset !== "utf8") {
        if (iconv.encodingExists(charset)) {
            return iconv.decode(Buffer.from(buffer), charset);
        }
    }
    return new TextDecoder("utf-8", { fatal: false }).decode(buffer);
}
export async function fetchText(rawUrl, init = {}) {
    let currentUrl = new URL(rawUrl);
    let redirects = 0;
    while (true) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const response = await fetch(currentUrl, {
                ...init,
                redirect: "manual",
                signal: controller.signal,
                headers: {
                    "user-agent": userAgent,
                    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                    ...(init.headers ?? {}),
                },
            });
            if (response.status >= 300 && response.status < 400) {
                const location = response.headers.get("location");
                if (!location) {
                    throw new Error(`请求被重定向但未提供 location: ${response.status}`);
                }
                const nextUrl = new URL(location, currentUrl);
                assertOfficialUrl(nextUrl.toString());
                currentUrl = nextUrl;
                redirects += 1;
                if (redirects > maxRedirects) {
                    throw new Error("重定向次数过多");
                }
                continue;
            }
            if (!response.ok) {
                throw new Error(`请求失败: ${response.status}`);
            }
            const buffer = await readWithLimit(response);
            return {
                url: currentUrl.toString(),
                status: response.status,
                headers: response.headers,
                text: decodeBody(buffer, response.headers.get("content-type")),
            };
        }
        finally {
            clearTimeout(timer);
            await delay(0);
        }
    }
}
//# sourceMappingURL=fetch.js.map