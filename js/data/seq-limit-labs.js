/* מודלים מספריים למעבדות יחידה 03. */
export function sandwichPoints(end, center, amplitude, shrinking) {
  return Array.from({ length: end }, (_, i) => {
    const n = i + 1;
    const radius = shrinking ? amplitude/n : amplitude;
    return { n, low: center-radius, value: center + radius*(-1)**n, high: center+radius };
  });
}

export function eulerPoint(n, c, d) {
  const u = c/n, v = d*n;
  return { u, v, base: 1+u, product: c*d, value: Math.exp(v*Math.log1p(u)), target: Math.exp(c*d) };
}
