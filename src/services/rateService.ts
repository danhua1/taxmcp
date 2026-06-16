import type { TaxRateSearchParams, TaxRateSearchResponse } from "../types.js";
import { searchTaxContent } from "./searchService.js";

const taxTypeLabels = {
  vat: "增值税",
  cit: "企业所得税",
  pit: "个人所得税",
  consumption_tax: "消费税",
  tariff: "关税",
  other: "税费",
} as const;

function buildRateQuery(params: TaxRateSearchParams) {
  const parts = [taxTypeLabels[params.taxType], params.query, params.region, params.date ? `${params.date} 适用` : undefined, "税率"];
  return parts.filter(Boolean).join(" ");
}

export async function searchTaxRate(params: TaxRateSearchParams): Promise<TaxRateSearchResponse> {
  const query = buildRateQuery(params);
  const result = await searchTaxContent({
    query,
    page: 1,
    pageSize: params.pageSize ?? 10,
    documentType: "rate",
  });

  const warnings = [...result.warnings];
  warnings.push({
    message: "税率适用需结合纳税人身份、业务类型、地区和执行期限，以官方原文及主管税务机关口径为准。",
  });

  const answer = result.results.length
    ? `已基于官方公开页面检索到 ${result.results.length} 条与“${query}”相关的依据，请优先查看发布日期最新、来源最权威的原文。`
    : `未检索到“${query}”的明确税率依据，建议改用更具体的税种、业务类型或政策文号继续查询。`;

  return {
    taxType: params.taxType,
    query,
    answer,
    officialReferences: result.results,
    warnings,
  };
}
