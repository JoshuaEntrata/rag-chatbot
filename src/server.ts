import express from "express";
import http from "http";
import dotenv from "dotenv";
import { setupWebsocket } from "./libs/websocket";

dotenv.config();

const app = express();
app.use(express.json());

const server = http.createServer(app);
setupWebsocket(server);

app.get("/", (_, res) => res.send("ok"));

server.listen(process.env.PORT, () => {
  console.log(`Server running on localhost:${process.env.PORT}`);
});
