import type { OfficialSource, TaxDocument, TaxSearchParams, TaxSearchResult, TaxSearchWarning } from "../types.js";

export type SearchAdapter = {
  source: OfficialSource;
  search(params: TaxSearchParams): Promise<{ results: TaxSearchResult[]; warnings: TaxSearchWarning[] }>;
  fetchDocument(url: string): Promise<TaxDocument>;
};
