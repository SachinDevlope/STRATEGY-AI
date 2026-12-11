import { MongoClient, type Collection, type Db, type Document } from "mongodb";

const options = {};

const globalWithMongo = global as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

// Connects on first call, so `next build` works without MONGODB_URI.
// Cached on `global` so dev hot reloads reuse one connection.
export function getClientPromise(): Promise<MongoClient> {
  if (!globalWithMongo._mongoClientPromise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('Missing environment variable "MONGODB_URI".');
    }
    // Drop a failed connection from the cache so the next call retries.
    const pending = new MongoClient(uri, options).connect();
    pending.catch(() => {
      if (globalWithMongo._mongoClientPromise === pending) {
        globalWithMongo._mongoClientPromise = undefined;
      }
    });
    globalWithMongo._mongoClientPromise = pending;
  }
  return globalWithMongo._mongoClientPromise;
}

/** The database named in MONGODB_URI. Auth.js manages its own collections. */
export async function getDb(): Promise<Db> {
  const connected = await getClientPromise();
  return connected.db();
}

/**
 * Indexes for collections of per-user documents. Every list page filters by
 * userId and sorts newest first; without this index each query scans the
 * whole collection. Lookups by _id already use the built-in _id index.
 */
export const USER_COLLECTION_INDEX = { userId: 1, createdAt: -1 } as const;

const indexed = new Map<string, Promise<unknown>>();

/**
 * A per-user collection, with its index created once per server process.
 * Not awaited: a missing index only slows queries, so it must never fail or
 * delay a request. A failed attempt is forgotten so the next call retries.
 */
export async function userCollection<T extends Document>(name: string): Promise<Collection<T>> {
  const collection = (await getDb()).collection<T>(name);
  if (!indexed.has(name)) {
    const pending = collection
      .createIndex(USER_COLLECTION_INDEX, { name: "userId_createdAt" })
      .catch((error) => {
        indexed.delete(name);
        console.error(`Could not create the index on ${name}:`, error);
      });
    indexed.set(name, pending);
  }
  return collection;
}
