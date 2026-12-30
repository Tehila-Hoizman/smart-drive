export interface EvalCase {
  name: string;
  content: string;
  expected: string;
}

export const cases: EvalCase[] = [
  {
    name: 'recipe hebrew',
    content: 'מתכון לעוגת שוקולד: 2 כוסות קמח, כוס סוכר, 3 ביצים. מערבבים ואופים 35 דקות ב-180 מעלות.',
    expected: 'recipes',
  },
  {
    name: 'rental contract hebrew',
    content: 'הסכם שכירות בין דוד כהן לשרה לוי. דמי שכירות 4,500 ש"ח לחודש לתקופה של 12 חודשים.',
    expected: 'contracts',
  },
  {
    name: 'grocery receipt hebrew',
    content: 'סופרמרקט השכונה. חלב 6.90, לחם 7.50, ביצים 14.90. סה"כ לתשלום 29.30 ש"ח.',
    expected: 'receipts',
  },
  {
    name: 'medical hebrew',
    content: 'סיכום ביקור רפואי. אבחנה: דלקת גרון חיידקית. טיפול: אנטיביוטיקה שלוש פעמים ביום למשך 10 ימים.',
    expected: 'medical',
  },
  {
    name: 'work hebrew',
    content: 'סיכום פגישת צוות פיתוח. משימות: לסיים את חיבור התור עד יום חמישי, לכתוב מקרי בדיקה.',
    expected: 'work',
  },
  {
    name: 'family hebrew',
    content: 'רשימת הכנות ליום ההולדת של סבתא רחל. אורחים, סלטים, עוגת גבינה, בלונים.',
    expected: 'family',
  },
  {
    name: 'garbled',
    content: 'אבג דהו זחט יכל מנס עפצ קרש 12345 בלבלה אין כאן תוכן משמעותי',
    expected: 'other',
  },
  {
    name: 'pharmacy receipt english',
    content: 'Pharmacy Receipt. Paracetamol 18.90, Vitamin D 42.50. Total 61.40 ILS. Paid by credit card.',
    expected: 'receipts',
  },
  {
    name: 'employment contract english',
    content: 'Employment Agreement between BrightTech Ltd and Maya Sharon. Monthly salary 16,000 ILS gross. Either party may terminate with 30 days notice.',
    expected: 'contracts',
  },
];