import { MongoClient } from "mongodb";

export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI");

  if (!globalThis.whyConnectedClient) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    globalThis.whyConnectedClient = client.connect().catch((error) => {
      delete globalThis.whyConnectedClient;
      throw error;
    });
  }

  return (await globalThis.whyConnectedClient).db();
}
