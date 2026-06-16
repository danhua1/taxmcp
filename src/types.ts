export type TaxSourceId = "chinatax" | "mof" | "gov" | "npc_flk";

export type TaxDocumentType = "policy" | "notice" | "law" | "interpretation" | "rate" | "unknown";

export type NoticeType = "announcement" | "notice" | "interpretation" | "all";

export type TaxType = "vat" | "cit" | "pit" | "consumption_tax" | "tariff" | "other";

export type OfficialSource = {
  id: TaxSourceId;
  name: string;
  domains: string[];
  weight: number;
};

export type TaxSearchWarning = {
  source?: string;
  message: string;
};

export type TaxAttachment = {
  title: string;
  url: string;
};

export type TaxSearchResult = {
  title: string;
  source: string;
  sourceId: TaxSourceId;
  sourceDomain: string;
  documentNumber: string | null;
  publishDate: string | null;
  issuingAuthority: string | null;
  url: string;
  summary: string;
  snippet: string | null;
  documentType: TaxDocumentType;
  retrievedAt: string;
};

export type TaxDocument = {
  title: string;
  source: string;
  sourceId: TaxSourceId;
  sourceDomain: string;
  documentNumber: string | null;
  publishDate: string | null;
  issuingAuthority: string | null;
  url: string;
  summary: string;
  text: string | null;
  attachments: TaxAttachment[];
  retrievedAt: string;
  warnings: TaxSearchWarning[];
};

export type TaxSearchParams = {
  query: string;
  sources?: TaxSourceId[];
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
  includeFullText?: boolean;
  noticeType?: NoticeType;
  documentType?: TaxDocumentType;
};

export type TaxSearchResponse = {
  query: string;
  sourcesSearched: TaxSourceId[];
  results: TaxSearchResult[];
  warnings: TaxSearchWarning[];
};

export type TaxRateSearchParams = {
  taxType: TaxType;
  query?: string;
  region?: string;
  date?: string;
  pageSize?: number;
};

export type TaxRateSearchResponse = {
  taxType: TaxType;
  query: string;
  answer: string;
  officialReferences: TaxSearchResult[];
  warnings: TaxSearchWarning[];
};
