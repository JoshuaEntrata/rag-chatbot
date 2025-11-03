# RAG Chatbot

This repository implements a small RAG (Retrieval-Augmented Generation) chatbot that:

- Polls a Google Drive folder for Google Docs
- Downloads document text
- Chunks documents, generates embeddings with Google's Generative AI, and upserts vectors into Pinecone
- Exposes a simple HTTP endpoint to ask questions that are answered by querying Pinecone and using a Google generative model to form the reply

This project is intended as a minimal, local proof-of-concept for building a RAG pipeline using Google Docs as the content source.

## Quick architecture overview

1. `src/helpers/poller.ts` polls Google Drive every few seconds for changes in the configured folder.
2. When a doc changed, `src/libs/google.ts` + `src/helpers/processDoc.ts` fetch and process the doc:
   - `getGoogleDocText` extracts the textual content of a Google Doc
   - `processDoc` chunk the text, calls `embedTexts` and upserts chunks to Pinecone
3. When you POST a question to `/ask`, `src/models/rag.ts`:
   - embeds the question
   - queries Pinecone for relevant chunks
   - calls Google Generative model to produce the final answer using the retrieved contexts

## Notes

- For my use-case, I have documents related to coffee shop menu and about us, so this chatbot serves the coffee shop. If you have different data, adjust the prompt in `src/models/rag.ts` (look for the prompt construction or system message) to better fit your use-case.
