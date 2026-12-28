/** Choose the last heading above the reading line; the article end makes the last section reachable. */
export function currentSectionIndex(tops: readonly number[], readingLine: number, atArticleEnd: boolean): number {
  if (!tops.length) return -1;
  if (atArticleEnd) return tops.length - 1;
  let current = -1;
  for (let i = 0; i < tops.length; i++) if (tops[i] <= readingLine) current = i;
  return current;
}
