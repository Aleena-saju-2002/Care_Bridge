// Splits a long text into small overlapping pieces ("chunks") for the RAG search.
// Small pieces = the search can return just the part that matters.
// Overlap = a sentence cut at the end of one piece is still whole in the next one.

export interface ChunkOptions {
  size: number; // max characters in one piece
  overlap: number; // characters repeated from the end of the previous piece
}

export function chunkText(text: string, { size, overlap }: ChunkOptions): string[] {
  const clean = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (!clean) return [];
  if (clean.length <= size) return [clean];

  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + size, clean.length);
    if (end < clean.length) {
      // end at a line break or a sentence end, if there is one in the second half of the piece
      const window = clean.slice(start, end);
      const cut = Math.max(window.lastIndexOf('\n'), window.lastIndexOf('. '));
      if (cut > size / 2) end = start + cut + 1;
    }
    chunks.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = Math.max(end - overlap, start + 1);
  }
  return chunks.filter(Boolean);
}