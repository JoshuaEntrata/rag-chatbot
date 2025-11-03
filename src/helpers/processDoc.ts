import { chunkText } from "../helpers/chunk";
import { embedTexts } from "../helpers/embedding";
import { index } from "../libs/pinecone";

interface DocInfo {
  id: string;
  name: string;
  text: string;
}

export async function processDoc({ id, name, text }: DocInfo) {
  const chunks = chunkText(text);
  const vectors = await embedTexts(chunks);

  const items = vectors.map((v, i) => ({
    id: `${id}_${i}`,
    values: v,
    metadata: {
      docId: id,
      chunk: i,
      text: chunks[i],
      sourceName: name,
    },
  }));

  await index.upsert(items);
  console.log(`upserted ${items.length} chunks for doc ${name}`);
}
