import path from "path";
import fs from "fs";
import { google } from "googleapis";

const TOKEN_PATH = path.join(process.cwd(), "src/auth/token.json");

export async function authorize() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

  const oauth2Client = new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    "http://localhost/oauth2"
  );

  if (fs.existsSync(TOKEN_PATH)) {
    const token = JSON.parse(fs.readFileSync(TOKEN_PATH, "utf-8"));
    oauth2Client.setCredentials(token);
    return oauth2Client;
  }

  throw new Error("token.json missing - you must login first");
}
