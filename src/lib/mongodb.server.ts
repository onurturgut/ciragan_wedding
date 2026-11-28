import 'server-only';
import { MongoClient, type Db } from 'mongodb';
import { serverEnv } from './env.server';

declare global { var __ciraganMongo: Promise<MongoClient> | undefined; }

export async function database(): Promise<Db> {
  const { MONGODB_URI, MONGODB_DB } = serverEnv();
  const clientPromise = global.__ciraganMongo ?? new MongoClient(MONGODB_URI).connect();
  if (process.env.NODE_ENV !== 'production') global.__ciraganMongo = clientPromise;
  return (await clientPromise).db(MONGODB_DB);
}
