import { findQuotes } from './highlight';

const highlighted = (content: string, quotes: string[]) =>
    findQuotes(content, quotes).map((r) => content.slice(r.start, r.end));

describe('findQuotes', () => {
    it('finds an exact quote', () => {
        expect(highlighted('שורה ראשונה\nדמי השכירות הם 4,500 שקלים\nסוף', ['דמי השכירות הם 4,500 שקלים']))
            .toEqual(['דמי השכירות הם 4,500 שקלים']);
    });

    it('ignores differences in line breaks and punctuation', () => {
        expect(highlighted('זמן הכנה: . ,20דקות.\nזמן אפייה', ['זמן הכנה: 20 דקות.']))
            .toEqual(['זמן הכנה: . ,20דקות']);
    });

    it('drops quotes that are not in the document', () => {
        expect(findQuotes('דמי השכירות הם 4,500 שקלים', ['דמי השכירות הם 9,000 שקלים'])).toEqual([]);
    });

    it('drops quotes too short to identify a line', () => {
        expect(findQuotes('4 תפוחים גדולים', ['4', ''])).toEqual([]);
    });

    it('merges overlapping quotes and sorts them', () => {
        expect(highlighted('alpha beta gamma delta epsilon', ['delta epsilon', 'beta gamma', 'alpha beta']))
            .toEqual(['alpha beta gamma', 'delta epsilon']);
    });
});
