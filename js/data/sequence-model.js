const r = String.raw;
export const SEQUENCE_MODELS = [
  { label: 'עולה ומתקרבת לאחת', formula: r`a_n=\frac n{n+2}`, at: n => n / (n + 2), note: 'האחת היא סופרימום. שליש הוא המינימום ומתקבל באיבר הראשון.' },
  { label: 'סימן מתחלף', formula: r`a_n=(-1)^n`, at: n => (-1) ** n, note: 'שני הקצוות מתקבלים שוב ושוב, והסדרה ממשיכה לקפוץ ביניהם.' },
  { label: 'יורדת ואז עולה', formula: r`a_n=n^2-4n`, at: n => n * n - 4 * n, note: 'האיבר השני הוא המינימום. ככל שמגדילים את טווח האינדקסים, רואים שהערכים עוברים כל גובה.' },
];

export function sequenceWindow(model, end, lower, upper) {
  return Array.from({ length: end }, (_, i) => {
    const n = i + 1, value = model.at(n);
    return { n, value, inside: value >= lower && value <= upper };
  });
}

export function geometricWindow(start, end) {
  const terms = Array.from({ length: end - start + 1 }, (_, i) => ({ k: start + i, value: 2 * 3 ** (start + i) }));
  return { terms, count: end - start + 1, sum: terms.reduce((acc, t) => acc + t.value, 0) };
}
