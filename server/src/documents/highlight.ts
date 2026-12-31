export interface TextRange {
    start: number;
    end: number;
}

// Shorter quotes, such as a lone number, would match unrelated text
const MIN_QUOTE_LENGTH = 6;

// Keeps only letters and digits, and remembers where each one was in the
// original. PDF extraction moves punctuation and line breaks around, so
// comparing the raw text would miss quotes that are really there.
function normalize(text: string): { text: string; positions: number[] } {
    let normalized = '';
    const positions: number[] = [];
    for (const match of text.matchAll(/[\p{L}\p{N}]/gu)) {
        const char = match[0].toLowerCase();
        normalized += char;
        for (let i = 0; i < char.length; i++) positions.push(match.index);
    }
    return { text: normalized, positions };
}

/** Finds each quote in the content. Quotes that are not there are dropped. */
export function findQuotes(content: string, quotes: string[]): TextRange[] {
    const source = normalize(content);
    const ranges: TextRange[] = [];

    for (const quote of quotes) {
        const target = normalize(quote).text;
        if (target.length < MIN_QUOTE_LENGTH) continue;
        const index = source.text.indexOf(target);
        if (index === -1) continue;
        ranges.push({
            start: source.positions[index],
            end: source.positions[index + target.length - 1] + 1,
        });
    }

    return mergeRanges(ranges);
}

function mergeRanges(ranges: TextRange[]): TextRange[] {
    const merged: TextRange[] = [];
    for (const range of [...ranges].sort((a, b) => a.start - b.start)) {
        const last = merged.at(-1);
        if (last && range.start <= last.end) {
            last.end = Math.max(last.end, range.end);
        } else {
            merged.push({ ...range });
        }
    }
    return merged;
}
