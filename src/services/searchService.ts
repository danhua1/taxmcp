import pLimit from "p-limit";
import { defaultLawSources, defaultNoticeSources, defaultPolicySources } from "../config/sources.js";
import type { TaxSearchParams, TaxSearchResponse, TaxSearchResult, TaxSourceId } from "../types.js";
import { chinataxAdapter } from "../adapters/chinatax.js";
import { mofAdapter } from "../adapters/mof.js";
import { govAdapter } from "../adapters/gov.js";
import { npcFlkAdapter } from "../adapters/npcFlk.js";
import type { SearchAdapter } from "../adapters/types.js";
import { toErrorMessage } from "../utils/errors.js";

const adapters: Record<TaxSourceId, SearchAdapter> = {
  chinatax: chinataxAdapter,
  mof: mofAdapter,
  gov: govAdapter,
  npc_flk: npcFlkAdapter,
};

function uniqueByUrl(results: TaxSearchResult[]) {
  const seen = new Set<string>();
  return results.filter((result) => {
    if (seen.has(result.url)) {
      return false;
    }
    seen.add(result.url);
    return true;
  });
}

function sortResults(results: TaxSearchResult[]) {
  return [...results].sort((left, right) => {
    const leftDate = left.publishDate ?? "";
    const rightDate = right.publishDate ?? "";
    if (leftDate !== rightDate) {
      return rightDate.localeCompare(leftDate);
    }
    return left.title.localeCompare(right.title, "zh-CN");
  });
}

function resolveSources(params: TaxSearchParams): TaxSourceId[] {
  if (params.sources?.length) {
    return params.sources;
  }

  if (params.documentType === "law") {
    return defaultLawSources;
  }

  if (params.documentType === "notice" || params.noticeType) {
    return defaultNoticeSources;
  }

  return defaultPolicySources;
}

export async function searchTaxContent(params: TaxSearchParams): Promise<TaxSearchResponse> {
  const sources = resolveSources(params);
  const limit = pLimit(2);
  const tasks = sources.map((sourceId) =>
    limit(async () => {
      const adapter = adapters[sourceId];
      try {
        return await adapter.search(params);
      } catch (error) {
        return {
          results: [],
          warnings: [{ source: adapter.source.name, message: toErrorMessage(error) }],
        };
      }
    }),
  );

  const settled = await Promise.all(tasks);
  const results = sortResults(uniqueByUrl(settled.flatMap((item) => item.results)));
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  const start = (page - 1) * pageSize;

  return {
    query: params.query,
    sourcesSearched: sources,
    results: results.slice(start, start + pageSize),
    warnings: settled.flatMap((item) => item.warnings),
  };
}
