const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Marks the searched words in the text. */
function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.split(/\s+/).filter(Boolean);
  if (words.length === 0) return text;

  // split() with a capture group puts the matches at the odd positions.
  const parts = text.split(new RegExp(`(${words.map(escape).join("|")})`, "gi"));
  // oxlint-disable-next-line react/no-array-index-key -- the parts have no identity
  return parts.map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part));
}

export default Highlight;
