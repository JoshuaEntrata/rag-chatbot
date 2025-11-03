export function chunkText(raw: string, chunkSize = 500) {
  const sentences = raw.split(/(?<=[.?!])\s+/);
  const chunks: string[] = [];
  let buffer = "";

  for (const s of sentences) {
    if ((buffer + s).length > chunkSize) {
      chunks.push(buffer);
      buffer = s;
    } else {
      buffer += (buffer ? " " : "") + s;
    }
  }

  if (buffer) chunks.push(buffer);
  return chunks;
}
