import { google } from "googleapis";
import dotenv from "dotenv";
dotenv.config();

export async function getDriveClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    "http://localhost:3000/oauth2" // update later
  );

  // create user login and setting of token

  return google.drive({ version: "v3", auth: oauth2Client });
}
