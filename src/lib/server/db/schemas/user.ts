import {
  pgTable,
  integer,
  varchar,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from "$env/static/private";

export const userTable = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  displayName: varchar({ length: 31 }).notNull().unique(),
  email: varchar({ length: 255 }).notNull().unique(),
  hash: text().notNull(),
  role: varchar({ length: 15 }),
  verificationCode: text().notNull().unique(),
  verified: boolean().notNull().default(false),
  lastVerificationCodeSentAt: timestamp({ mode: "date" }),
});

export type DbUser = typeof userTable.$inferSelect;

const ADMIN_ROLES = new Set<string | null | undefined>(["dug", "admin"]);
export const isAdmin = (user: DbUser): boolean => {
  return ADMIN_ROLES.has(user.role);
};

export const createTokenFromUser = (user: DbUser): string => {
  return jwt.sign({
    displayName: user.displayName
  }, JWT_SECRET)
}