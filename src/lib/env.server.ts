import "server-only";
import { z } from "zod";

const schema = z
  .object({
    MONGODB_URI: z.string().min(1),
    MONGODB_DB: z.string().default("ciragan"),
    R2_ACCOUNT_ID: z.string().min(1),
    R2_ACCESS_KEY_ID: z.string().min(1),
    R2_SECRET_ACCESS_KEY: z.string().min(1),
    R2_PUBLIC_BUCKET: z.string().min(1).optional(),
    R2_PRIVATE_BUCKET: z.string().min(1).optional(),
    R2_BUCKET: z.string().min(1).optional(),
    R2_PUBLIC_BASE_URL: z.string().url(),
    ADMIN_PASSWORD: z.string().min(1),
    ADMIN_SESSION_SECRET: z.string().min(32),
  })
  .refine((env) => env.R2_PUBLIC_BUCKET || env.R2_BUCKET, {
    message: "R2_PUBLIC_BUCKET gereklidir.",
  })
  .refine((env) => env.R2_PRIVATE_BUCKET || env.R2_BUCKET, {
    message: "R2_PRIVATE_BUCKET gereklidir.",
  });

export function serverEnv() {
  const env = schema.parse(process.env);
  return {
    ...env,
    R2_PUBLIC_BUCKET: env.R2_PUBLIC_BUCKET || env.R2_BUCKET!,
    R2_PRIVATE_BUCKET: env.R2_PRIVATE_BUCKET || env.R2_BUCKET!,
  };
}
