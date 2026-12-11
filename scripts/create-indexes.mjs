// Creates the per-user indexes ahead of time and prints what each collection has.
// The app also creates them lazily (lib/mongodb.ts userCollection), so this is
// for a new database, or to check an existing one.
//
//   npm run db:indexes                 (reads MONGODB_URI from .env.local)
//
// Safe to run more than once: createIndex is a no-op when the index exists.
import { MongoClient } from "mongodb";

// Keep in step with USER_COLLECTION_INDEX and the store files in lib/.
const USER_COLLECTIONS = [
  "resumes",
  "job_descriptions",
  "resume_analyses",
  "mock_interviews",
  "star_stories",
];
const INDEX = { userId: 1, createdAt: -1 };

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Missing MONGODB_URI. Run with: node --env-file=.env.local scripts/create-indexes.mjs');
  process.exit(1);
}

const client = new MongoClient(uri);
try {
  await client.connect();
  const db = client.db();
  console.log(`Database: ${db.databaseName}`);
  for (const name of USER_COLLECTIONS) {
    const collection = db.collection(name);
    await collection.createIndex(INDEX, { name: "userId_createdAt" });
    const indexes = await collection.indexes();
    const count = await collection.estimatedDocumentCount();
    console.log(
      `  ${name.padEnd(18)} ${String(count).padStart(6)} docs  indexes: ${indexes.map((i) => i.name).join(", ")}`
    );
  }
} finally {
  await client.close();
}
