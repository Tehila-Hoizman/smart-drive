import 'dotenv/config';
import { ClassificationService } from '../src/documents/classification.service';
import { cases } from './cases';

async function classifyWithRetry(
  service: ClassificationService,
  content: string,
) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await service.classify(content);
    } catch (error) {
      if (attempt === 3) throw error;
      console.log(`Retry ${attempt} after error...`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
  throw new Error('unreachable');
}

async function main() {
  const service = new ClassificationService();
  let correct = 0;

  for (const testCase of cases) {
    const start = Date.now();
const result = await classifyWithRetry(service, testCase.content);
    const ms = Date.now() - start;
    const ok = result.category === testCase.expected;
    if (ok) correct++;

    console.log(
      `${ok ? 'PASS' : 'FAIL'} ${testCase.name}: ` +
        `expected ${testCase.expected}, got ${result.category} ` +
        `(${(result.confidence * 100).toFixed(0)}%, ${ms}ms)`,
    );
  }

  const accuracy = ((correct / cases.length) * 100).toFixed(1);
  console.log(`\nAccuracy: ${correct}/${cases.length} = ${accuracy}%`);
}

main().catch((error) => {
  console.error('Evals failed:', error);
  process.exit(1);
});