import 'dotenv/config';
import { EmbeddingService } from '../src/documents/embedding.service';

async function main() {
  const service = new EmbeddingService();
  const vector = await service.embed('דמי שכירות חודשיים');
  console.log('dimensions:', vector.length);
  console.log('first values:', vector.slice(0, 5));
}

main().catch((error) => {
  console.error('Failed:', error);
  process.exit(1);
});