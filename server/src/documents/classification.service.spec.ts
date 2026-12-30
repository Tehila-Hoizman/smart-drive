import { ClassificationService } from './classification.service';

const mockGenerateContent = jest.fn();

// Replaces the whole Gemini SDK, so no real API call can happen
jest.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent: mockGenerateContent };
  },
  Type: { OBJECT: 'OBJECT', STRING: 'STRING', NUMBER: 'NUMBER' },
}));

describe('ClassificationService classify', () => {
  const service = new ClassificationService();
  const geminiReturns = (answer: object) =>
    mockGenerateContent.mockResolvedValue({ text: JSON.stringify(answer) });

  beforeEach(() => mockGenerateContent.mockReset());

  it('returns a valid answer unchanged', async () => {
    const answer = {
      category: 'receipts',
      summary: 'A fridge receipt',
      confidence: 0.9,
    };
    geminiReturns(answer);

    await expect(service.classify('text')).resolves.toEqual(answer);
  });

  it('rejects a category that is not in the list', async () => {
    geminiReturns({ category: 'sports', summary: 'A game', confidence: 0.9 });

    await expect(service.classify('text')).rejects.toThrow(
      'Invalid category: sports',
    );
  });

  it('rejects confidence above 1', async () => {
    geminiReturns({ category: 'receipts', summary: 'A', confidence: 1.1 });

    await expect(service.classify('text')).rejects.toThrow(
      'Invalid confidence: 1.1',
    );
  });

  it('rejects confidence below 0', async () => {
    geminiReturns({ category: 'receipts', summary: 'A', confidence: -0.1 });

    await expect(service.classify('text')).rejects.toThrow(
      'Invalid confidence: -0.1',
    );
  });

  it.each([0, 1])('accepts the edge value %d', async (confidence) => {
    const answer = { category: 'receipts', summary: 'A', confidence };
    geminiReturns(answer);

    await expect(service.classify('text')).resolves.toEqual(answer);
  });

  it('rejects an answer without confidence', async () => {
    geminiReturns({ category: 'receipts', summary: 'A' });

    await expect(service.classify('text')).rejects.toThrow(
      'Invalid confidence: undefined',
    );
  });

  it('rejects confidence that is text instead of a number', async () => {
    geminiReturns({ category: 'receipts', summary: 'A', confidence: '0.9' });

    await expect(service.classify('text')).rejects.toThrow(
      'Invalid confidence: 0.9',
    );
  });
});
