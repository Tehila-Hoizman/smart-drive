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

describe('DocumentsProcessor process', () => {
  const update = jest.fn();
  const findUniqueOrThrow = jest.fn();
  const classify = jest.fn();
  const processor = new DocumentsProcessor(
    { document: { update, findUniqueOrThrow } } as never,
    { classify } as never,
  );
  const job = { data: { documentId: 7 } } as Job<{ documentId: number }>;

  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
    findUniqueOrThrow.mockResolvedValue({ id: 7, content: 'document text' });
  });

  afterEach(() => jest.restoreAllMocks());

  it('saves the result as classified when confidence is above the threshold', async () => {
    classify.mockResolvedValue({
      category: 'receipts',
      summary: 'A fridge receipt',
      confidence: 0.9,
    });

    await processor.process(job);

    expect(classify).toHaveBeenCalledWith('document text');
    expect(update).toHaveBeenLastCalledWith({
      where: { id: 7 },
      data: {
        category: 'receipts',
        summary: 'A fridge receipt',
        confidence: 0.9,
        status: 'classified',
      },
    });
  });

  it('sends the document to review when confidence is below the threshold', async () => {
    classify.mockResolvedValue({
      category: 'receipts',
      summary: 'A fridge receipt',
      confidence: 0.69,
    });

    await processor.process(job);

    expect(update).toHaveBeenLastCalledWith({
      where: { id: 7 },
      data: expect.objectContaining({ status: 'needs_review' }),
    });
  });

  it('treats confidence of exactly 0.7 as classified', async () => {
    classify.mockResolvedValue({
      category: 'receipts',
      summary: 'A fridge receipt',
      confidence: 0.7,
    });

    await processor.process(job);

    expect(update).toHaveBeenLastCalledWith({
      where: { id: 7 },
      data: expect.objectContaining({ status: 'classified' }),
    });
  });

  it('sends category other to review even when confidence is high', async () => {
    classify.mockResolvedValue({
      category: 'other',
      summary: 'Unclear text',
      confidence: 0.95,
    });

    await processor.process(job);

    expect(update).toHaveBeenLastCalledWith({
      where: { id: 7 },
      data: expect.objectContaining({ status: 'needs_review' }),
    });
  });

  it('rethrows a classification error and saves no result', async () => {
    classify.mockRejectedValue(new Error('gemini down'));

    await expect(processor.process(job)).rejects.toThrow('gemini down');

    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { status: 'processing' },
    });
  });
});
