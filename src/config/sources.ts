import type { OfficialSource, TaxSourceId } from "../types.js";

export const officialSources: Record<TaxSourceId, OfficialSource> = {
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

export const defaultPolicySources: TaxSourceId[] = ["chinatax", "mof", "gov", "npc_flk"];
export const defaultNoticeSources: TaxSourceId[] = ["chinatax", "mof", "gov"];
export const defaultLawSources: TaxSourceId[] = ["npc_flk", "gov", "mof", "chinatax"];

export function getOfficialSource(sourceId: TaxSourceId) {
  return officialSources[sourceId];
}

export function getSourceByHostname(hostname: string): OfficialSource | undefined {
  const normalized = hostname.toLowerCase();

  return Object.values(officialSources).find((source) =>
    source.domains.some((domain) => normalized === domain || normalized.endsWith(`.${domain}`)),
  );
}

export function isAllowedOfficialHostname(hostname: string) {
  return Boolean(getSourceByHostname(hostname));
}

export function getSourceDomain(url: string) {
  return new URL(url).hostname.toLowerCase();
}
