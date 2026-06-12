import { providers } from "../data/providers.js";
import { scoringConfig } from "../data/providers.js";
import { scorePortfolio, summarizePortfolio } from "../src/scoring-engine.js";

const scored = scorePortfolio(providers);
const summary = summarizePortfolio(scored);
const validCategories = new Set(scoringConfig.categories.map((item) => item.label));

if (scored.length !== providers.length) {
  throw new Error("Not all providers were scored.");
}

for (const provider of scored) {
  const { performance, risk, blended, category } = provider.scores;
  if (![performance, risk, blended].every((score) => Number.isInteger(score) && score >= 0 && score <= 100)) {
    throw new Error(`Invalid score range for ${provider.id}.`);
  }
  if (!validCategories.has(category)) {
    throw new Error(`Invalid category for ${provider.id}: ${category}`);
  }
}

console.log(JSON.stringify(summary, null, 2));
