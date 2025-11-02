import path from "path";
import fs from "fs";
import { google } from "googleapis";

const TOKEN_PATH = path.join(process.cwd(), "token.json");

export async function authorize() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
}
