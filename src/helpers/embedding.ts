import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const genai = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

export async function embedTexts(texts: string[]) {
  const model = genai.getGenerativeModel({
    model: "models/text-embedding-004",
  });
  const vectors: number[][] = [];

  for (const t of texts) {
    const { embedding } = await model.embedContent(t);
    vectors.push(embedding.values);
  }

  return vectors;
}
