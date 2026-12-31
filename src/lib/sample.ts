/** Fixed ids make fictional reference rows easy to recognise, hide and remove. */
const uid = (n: number) => `5a5a5a5a-0000-4000-8000-${String(n).padStart(12, "0")}`;
export const SAMPLE = {
  area: uid(1), category: uid(2), product: uid(3), size: uid(4),
  retailers: [uid(5), uid(6)], observations: [uid(7), uid(8), uid(9)],
};
export const isSampleId = (id: string) => id.startsWith("5a5a5a5a-0000-4000-8000-");
