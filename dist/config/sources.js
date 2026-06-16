export const officialSources = {
    chinatax: {
        id: "chinatax",
        name: "国家税务总局",
        domains: ["chinatax.gov.cn", "www.chinatax.gov.cn"],
        weight: 100,
    },
    mof: {
        id: "mof",
        name: "财政部",
        domains: ["mof.gov.cn", "www.mof.gov.cn"],
        weight: 90,
    },
    gov: {
        id: "gov",
        name: "中国政府网",
        domains: ["gov.cn", "www.gov.cn"],
        weight: 80,
    },
    npc_flk: {
        id: "npc_flk",
        name: "国家法律法规数据库",
        domains: ["flk.npc.gov.cn"],
        weight: 95,
    },
};
export const defaultPolicySources = ["chinatax", "mof", "gov", "npc_flk"];
export const defaultNoticeSources = ["chinatax", "mof", "gov"];
export const defaultLawSources = ["npc_flk", "gov", "mof", "chinatax"];
export function getOfficialSource(sourceId) {
    return officialSources[sourceId];
}
export function getSourceByHostname(hostname) {
    const normalized = hostname.toLowerCase();
    return Object.values(officialSources).find((source) => source.domains.some((domain) => normalized === domain || normalized.endsWith(`.${domain}`)));
}
export function isAllowedOfficialHostname(hostname) {
    return Boolean(getSourceByHostname(hostname));
}
export function getSourceDomain(url) {
    return new URL(url).hostname.toLowerCase();
}
//# sourceMappingURL=sources.js.map