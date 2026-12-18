import Database from "@tauri-apps/plugin-sql";

export const DB_URL = "sqlite:flowspace.db";

let connection: Promise<Database> | null = null;

export function getDb(): Promise<Database> {
  if (!connection) {
    connection = Database.load(DB_URL).catch((error: unknown) => {
      connection = null;
      throw error;
    });
  }
  return connection;
}
