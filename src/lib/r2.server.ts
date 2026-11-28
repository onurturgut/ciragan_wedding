import 'server-only';
import { S3Client } from '@aws-sdk/client-s3';
import { serverEnv } from './env.server';

export function r2Client() {
  const env = serverEnv();
  return new S3Client({ region: 'auto', endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY } });
}
