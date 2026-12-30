import { Job } from 'bullmq';
import { DocumentsProcessor } from './documents.processor';

// The generated Prisma client and the LLM SDK are not needed here
jest.mock('../prisma/prisma.service', () => ({ PrismaService: class {} }));
jest.mock('./classification.service', () => ({
  ClassificationService: class {},
}));

describe('DocumentsProcessor onFailed', () => {
  const updateMany = jest.fn();
  const processor = new DocumentsProcessor(
    { document: { updateMany } } as never,
    {} as never,
  );
  const job = (finishedOn?: number) =>
    ({ data: { documentId: 7 }, finishedOn }) as Job<{ documentId: number }>;

  beforeEach(() => updateMany.mockReset());

  it('leaves the document alone while retries remain', async () => {
    await processor.onFailed(job());
    expect(updateMany).not.toHaveBeenCalled();
  });

  it('marks a pending document as failed after the last attempt', async () => {
    await processor.onFailed(job(Date.now()));
    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 7, status: { in: ['new', 'processing'] } },
      data: { status: 'failed' },
    });
  });

  it('does not throw when the database update fails', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    updateMany.mockRejectedValue(new Error('db down'));
    await expect(processor.onFailed(job(Date.now()))).resolves.toBeUndefined();
    log.mockRestore();
  });
});
