import { google } from "googleapis";
import dotenv from "dotenv";
import { authorize } from "../auth";

dotenv.config();

export async function getDriveClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    "http://localhost:3000/oauth2"
  );

  return google.drive({ version: "v3", auth: oauth2Client });
}

export async function getGoogleDocText(fileId: string) {
  const auth = await authorize();
  const docs = google.docs({ version: "v1", auth });

  const res = await docs.documents.get({ documentId: fileId });

  const body = res.data.body?.content || [];
  let text = "";

  for (const c of body) {
    const para = c.paragraph;
    if (!para) continue;

    for (const elem of para.elements || []) {
      if (elem.textRun?.content) {
        text += elem.textRun.content;
      }
    }
  }

  return text;
}
