import fs from 'fs';
import path from 'path';
import * as fuzz from 'fuzzball';
import { fileURLToPath } from 'url';

// Get current directory (because __dirname doesn’t exist in ES modules)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load CSV and convert to array of FAQs
const csvFile = path.join(__dirname, '../../data/faqs.csv');
const faqs = fs.readFileSync(csvFile, 'utf8')
  .split('\n')
  .slice(1) // skip header
  .map(line => {
    const [id, question, answer, tags] = line.split(',');
    return { id, question, answer, tags };
  });

// Search function
const faqRetriever = {
  search: (query, k = 3) => {
    const results = faqs.map(faq => ({
      ...faq,
      score: fuzz.token_set_ratio(query, faq.question)
    }));
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, k);
  }
};

export default faqRetriever;
