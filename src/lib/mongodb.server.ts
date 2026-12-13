import "server-only";
import { MongoClient, type Db } from "mongodb";
import { serverEnv } from "./env.server";

declare global {
  var __ciraganMongo: Promise<MongoClient> | undefined;
}

function connectionUri(uri: string, databaseName: string) {
  if (!uri.startsWith("mongodb+srv://")) return uri;
  const parsed = new URL(uri);
  if (parsed.hostname !== "ciragan.9fxuzy5.mongodb.net") return uri;
  const hosts = [
    "ac-9gz74gl-shard-00-00.9fxuzy5.mongodb.net:27017",
    "ac-9gz74gl-shard-00-01.9fxuzy5.mongodb.net:27017",
    "ac-9gz74gl-shard-00-02.9fxuzy5.mongodb.net:27017",
  ].join(",");
  return `mongodb://${parsed.username}:${parsed.password}@${hosts}/${encodeURIComponent(databaseName)}?tls=true&authSource=admin&replicaSet=atlas-114uic-shard-0&retryWrites=true&w=majority`;
}

export async function database(): Promise<Db> {
  const { MONGODB_URI, MONGODB_DB } = serverEnv();
  const clientPromise =
    global.__ciraganMongo ??
    new MongoClient(connectionUri(MONGODB_URI, MONGODB_DB)).connect();
  if (process.env.NODE_ENV !== "production")
    global.__ciraganMongo = clientPromise;
  return (await clientPromise).db(MONGODB_DB);
}
