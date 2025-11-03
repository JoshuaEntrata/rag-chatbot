import { google } from "googleapis";
import { authorize } from "../auth";
import { broadcast } from "../libs/websocket";
import { getGoogleDocText } from "../libs/google";
import { processDoc } from "./processDoc";

interface File {
  id: string;
  name: string;
  text: string;
}

const cache = new Map<string, string>();

export async function pollDrive() {
  const auth = await authorize();
  const drive = google.drive({ version: "v3", auth });
  const folder = process.env.GDRIVE_FOLDER_ID;

  const res = await drive.files.list({
    q: `'${folder}' in parents and mimeType='application/vnd.google-apps.document' and trashed=false`,
    fields: "files(id,name,modifiedTime)",
  });

  const changedFilesData: File[] = [];

  for (const file of res.data.files || []) {
    const prev = cache.get(file.id!);
    if (!prev || prev !== file.modifiedTime) {
      cache.set(file.id!, file.modifiedTime!);

      const text = await getGoogleDocText(file.id!);

      changedFilesData.push({ id: file.id!, name: file.name!, text });
    }
  }

  if (changedFilesData.length > 0) {
    for (const doc of changedFilesData) {
      await processDoc(doc);
    }

    broadcast({
      type: "embedding_done",
      docs: changedFilesData.map((d) => ({
        id: d.id,
        name: d.name,
      })),
    });

    console.log("broadcast done");
  }
}
