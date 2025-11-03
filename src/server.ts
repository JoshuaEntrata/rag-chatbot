import express from "express";
import http from "http";
import dotenv from "dotenv";
import { google } from "googleapis";
import fs from "fs";
import path from "path";

import { setupWebsocket } from "./libs/websocket";
import { pollDrive } from "./helpers/poller";
import { ragAnswer } from "./models/rag";

dotenv.config();

const AUTH_DIR = path.join(process.cwd(), "src/auth");
const TOKEN_PATH = path.join(AUTH_DIR, "token.json");

const app = express();
app.use(express.json());

const server = http.createServer(app);
setupWebsocket(server);

setInterval(() => {
  pollDrive().catch((err) => console.error("poll error", err));
}, 5000);

app.get("/", (_, res) => res.send("ok"));

app.get("/oauth2", async (req, res) => {
  const code = req.query.code as string;
  if (!code) return res.status(400).send("missing code");

  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  const oauth2 = new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    "http://localhost:3000/oauth2"
  );

  const { tokens } = await oauth2.getToken(code);

  if (!fs.existsSync(AUTH_DIR)) {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
  }

  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens));

  res.send({ message: "ok token saved. restart server" });
});

app.get("/auth-url", (_, res) => {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  const oauth2 = new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    "http://localhost:3000/oauth2"
  );

  const url = oauth2.generateAuthUrl({
    access_type: "offline",
    scope: ["https://www.googleapis.com/auth/drive.readonly"],
  });

  res.send({ url });
});

app.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: "question required" });

    const answer = await ragAnswer(question);
    res.json({ answer });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: `RAG failed: ${e}` });
  }
});

server.listen(process.env.PORT, () => {
  console.log(`Server running on localhost:${process.env.PORT}`);
});
