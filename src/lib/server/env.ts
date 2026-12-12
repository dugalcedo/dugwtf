import "dotenv/config";

const invalidEnvVars: string[] = []

if (!process.env.JWT_SECRET) invalidEnvVars.push("JWT_SECRET");
if (!process.env.DATABASE_URL) invalidEnvVars.push("DATABASE_URL");
if (!process.env.EMAIL) invalidEnvVars.push("EMAIL");
if (!process.env.EMAIL_APP_PASSWORD) invalidEnvVars.push("EMAIL_APP_PASSWORD");
if (!process.env.ADMIN_PASSWORD) invalidEnvVars.push("ADMIN_PASSWORD");

if (invalidEnvVars.length) throw new Error(`Invalid or missing env vars: ${invalidEnvVars.join(', ')}`);

export const DEV = process.env.DEV === "true";
export const JWT_SECRET = process.env.JWT_SECRET??"";
export const DATABASE_URL = process.env.DATABASE_URL??"";
export const EMAIL = process.env.EMAIL??"";
export const EMAIL_APP_PASSWORD = process.env.EMAIL_APP_PASSWORD??"";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD??"";
export const ROOT_URL = process.env.ROOT_URL??"";
