// Kill switch for AI tools. Takes effect within 30 seconds, no redeploy.
//   npm run ai:switch -- status
//   npm run ai:switch -- off interview      (resume | analysis | interview | star | transcribe | all)
//   npm run ai:switch -- on interview
// Uses MONGODB_URI from .env.local, so it changes whichever database that points at.
import { MongoClient } from "mongodb";

const FEATURES = ["resume", "analysis", "interview", "star", "transcribe", "all"];
const [command = "status", feature] = process.argv.slice(2);

if (!["status", "on", "off"].includes(command) || (command !== "status" && !FEATURES.includes(feature))) {
  console.error(`Usage: npm run ai:switch -- status | off <feature> | on <feature>\nFeatures: ${FEATURES.join(", ")}`);
  process.exit(1);
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. Add it to .env.local.");
  process.exit(1);
}

const client = new MongoClient(uri);
try {
  const settings = client.db().collection("app_settings");
  if (command !== "status") {
    const update = command === "off" ? { $addToSet: { disabled: feature } } : { $pull: { disabled: feature } };
    await settings.updateOne({ _id: "ai" }, { ...update, $set: { updatedAt: new Date() } }, { upsert: true });
  }
  const doc = await settings.findOne({ _id: "ai" });
  const off = doc?.disabled ?? [];
  console.log(off.length ? `Switched off: ${off.join(", ")}` : "All AI tools are on.");
  if (process.env.AI_DISABLED) console.log(`Also off through AI_DISABLED: ${process.env.AI_DISABLED}`);
} finally {
  await client.close();
}
