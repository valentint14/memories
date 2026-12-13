/** Fără diacritice, majuscule și cratimă: „targul de nunti” găsește „Târgul de nunți”, „abcd2345” găsește „ABCD-2345”. */
function fold(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/-/g, "");
}

/** Căutarea din registrul codurilor de reducere: în nota internă și în cod. */
export function matchesDiscountSearch(c: { code: string; note: string | null }, query: string): boolean {
  const q = fold(query.trim());
  if (q === "") return true;
  return [c.note, c.code].some((v) => v !== null && fold(v).includes(q));
}
