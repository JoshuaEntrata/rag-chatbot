import { WebSocketServer } from "ws";
import { Server } from "http";

let wss: WebSocketServer;

export function setupWebsocket(server: Server) {
  wss = new WebSocketServer({ server });

  wss.on("connection", (socket) => {
    console.log("client connected");

    socket.send(JSON.stringify({ type: "hello" }));
  });
}

export function broadcast(event: any) {
  if (!wss) return;

  const msg = JSON.stringify(event);

  for (const client of wss.clients) {
    client.send(msg);
  }
}
