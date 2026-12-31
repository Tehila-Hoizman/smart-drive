import { chatCases } from './chat-cases';

async function ask(question: string) {
    const res = await fetch('http://localhost:3000/documents/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
    });
    if (!res.ok) throw new Error(`ask failed: ${res.status}`);
    return res.json();
}

async function main() {
    let passed = 0;

    for (const testCase of chatCases) {
        const started = Date.now();
        const result = await ask(testCase.question);
        const ms = Date.now() - started;

        const anyOk =
            testCase.expectedInAnswer.length === 0 ||
            testCase.expectedInAnswer.some((text) => result.answer.includes(text));
        const allOk = (testCase.expectedAllInAnswer ?? []).every((text) =>
            result.answer.includes(text),
        );
        const answerOk = anyOk && allOk;

        const sourceOk =
            !testCase.expectedSource ||
            result.sources.some(
                (s: { documentName: string }) =>
                    s.documentName === testCase.expectedSource,
            );

        const ok = answerOk && sourceOk;
        if (ok) passed++;
        console.log(
            `${ok ? 'PASS' : 'FAIL'} ${testCase.question} (${ms}ms)`,
        );
        if (!ok) console.log('  answer:', result.answer);
    }

    console.log(`\nAccuracy: ${passed}/${chatCases.length}`);
}

main().catch((error) => {
    console.error('Failed:', error);
    process.exit(1);
});