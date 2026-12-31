export interface ChatEvalCase {
    question: string;
    expectedInAnswer: string[];
    expectedAllInAnswer?: string[];
    expectedSource?: string;
}

export const chatCases: ChatEvalCase[] = [
    {
        question: 'כמה דמי השכירות החודשיים בחוזה?',
        expectedInAnswer: ['ארבעת אלפים', '4,500'],
        expectedSource: 'long-contract.txt',
    },
    {
        question: 'מה גובה הערבות הבנקאית בחוזה?',
        expectedInAnswer: ['תשעת אלפים', '9,000'],
        expectedSource: 'long-contract.txt',
    },
    {
        question: 'כמה תפוחים צריך לעוגת התפוחים והקינמון?',
        expectedInAnswer: ['4', 'ארבעה'],
    },
    {
        question: 'מה מזג האוויר מחר בתל אביב?',
        expectedInAnswer: ['לא מצאתי', 'לא הצלחתי למצוא'],
    },
    {
        question: 'מה דמי השכירות החודשיים?',
        expectedInAnswer: [],
        expectedAllInAnswer: ['6,800', '4,200'],
    },
];