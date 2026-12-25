import { MongoClient } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

/**
 * Connects on first use and reuses the connection, including across hot reloads.
 * A failed attempt is forgotten, so the next request tries again.
 */
export function getMongoClient(): Promise<MongoClient> {
  if (!global._mongoClientPromise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) return Promise.reject(new Error("Please add your MongoDB URI to .env"));
    global._mongoClientPromise = new MongoClient(uri).connect().catch((error) => {
      global._mongoClientPromise = undefined;
      throw error;
    });
  }
  return global._mongoClientPromise;
}
