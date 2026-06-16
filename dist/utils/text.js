const whitespacePattern = /\s+/g;
export function normalizeWhitespace(value) {
    return value.replace(whitespacePattern, " ").trim();
}
export function truncateText(value, maxLength) {
    const normalized = normalizeWhitespace(value);
    if (normalized.length <= maxLength) {
        return normalized;
    }
    return `${normalized.slice(0, maxLength).trim()}...`;
}
export function extractPublishDate(text) {
    const normalized = normalizeWhitespace(text);
    const patterns = [
        /(?:发布日期|发布时间|发文日期|成文日期|公布日期)[:：\s]*(\d{4})[-./年](\d{1,2})[-./月](\d{1,2})日?/,
        /(\d{4})[-./年](\d{1,2})[-./月](\d{1,2})日/,
    ];
    for (const pattern of patterns) {
        const match = normalized.match(pattern);
        if (match) {
            const [, year, month, day] = match;
            return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
        }
    }
    return null;
}
export function extractDocumentNumber(text) {
    const normalized = normalizeWhitespace(text);
    const patterns = [
        /(国家税务总局公告\d{4}年第\d+号)/,
        /(财政部\s*税务总局公告\d{4}年第\d+号)/,
        /(财政部公告\d{4}年第\d+号)/,
        /((?:财税|财关税|财会|税总发|税总函|税委会公告|海关总署公告|国发|国办发|中华人民共和国主席令)〔\d{4}〕\d+号)/,
        /([一-龥]{1,12}公告\d{4}年第\d+号)/,
    ];
    for (const pattern of patterns) {
        const match = normalized.match(pattern);
        if (match) {
            return normalizeWhitespace(match[1]);
        }
    }
    return null;
}
export function extractIssuingAuthority(text) {
    const normalized = normalizeWhitespace(text);
    const patterns = [
        /(?:发文机关|发布机构|制定机关)[:：\s]*([^\s,，;；]{2,30})/,
        /(财政部\s*税务总局)/,
        /(国家税务总局)/,
        /(国务院)/,
        /(全国人民代表大会常务委员会)/,
        /(财政部)/,
    ];
    for (const pattern of patterns) {
        const match = normalized.match(pattern);
        if (match) {
            return normalizeWhitespace(match[1]);
        }
    }
    return null;
}
export function createSummary(text, query, maxLength = 300) {
    const normalized = normalizeWhitespace(text);
    if (!normalized) {
        return "未能从官方页面提取摘要，请打开原文链接核对。";
    }
    if (query) {
        const keywords = query.split(/\s+/).filter(Boolean);
        const index = keywords.map((keyword) => normalized.indexOf(keyword)).find((position) => position >= 0);
        if (typeof index === "number" && index >= 0) {
            const start = Math.max(0, index - 80);
            return truncateText(normalized.slice(start), maxLength);
        }
    }
    return truncateText(normalized, maxLength);
}
export function inferDocumentType(title, text = "") {
    const value = `${title} ${text}`;
    if (/法律|条例|办法|实施细则|税法/.test(value)) {
        return "law";
    }
    if (/公告|通告/.test(value)) {
        return "notice";
    }
    if (/解读|答问|问答/.test(value)) {
        return "interpretation";
    }
    if (/税率|税目/.test(value)) {
        return "rate";
    }
    if (/政策|通知|意见|规定/.test(value)) {
        return "policy";
    }
    return "unknown";
}
export function isWithinDateRange(date, dateFrom, dateTo) {
    if (!date) {
        return true;
    }
    if (dateFrom && date < dateFrom) {
        return false;
    }
    if (dateTo && date > dateTo) {
        return false;
    }
    return true;
}
//# sourceMappingURL=text.js.map