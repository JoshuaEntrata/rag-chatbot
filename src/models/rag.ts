import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import { embedTexts } from "../helpers/embedding";
import { index } from "../libs/pinecone";

dotenv.config();

const genai = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

export async function ragAnswer(question: string) {
  const [queryVec] = await embedTexts([question]);

  const res = await index.query({
    vector: queryVec,
    topK: 5,
    includeMetadata: true,
  });

  const contexts = res.matches?.map((m) => (m.metadata as any).text) || [];
  const contextStr = contexts.join("\n---\n");

  const prompt = `You are a helpful shop assistant designed to answer customer questions based on shop policies, menus, and resource materials.

        Retrieve relevant information from the provided internal documents and provide a concise, accurate, and informative answer to the customer's question.

        Use the tool called "shop_documents_tool" to retrieve any information from the shop's documents.

        If the answer cannot be found in the provided documents, respond with "I cannot find the answer in the available resources."
        
        Context: ${contextStr}
        
        Question: ${question}`;

  const model = genai.getGenerativeModel({ model: "models/gemini-2.5-flash" });

  const gen = await model.generateContent(prompt);
  const out = gen.response.text();

  return out;
}
