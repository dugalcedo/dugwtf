import {
  pgTable,
  integer,
  varchar,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { userTable } from "./user"

export const duoReivewTable = pgTable("duoReview", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  author1: integer().notNull().references(() => userTable.id),
  author2: integer().notNull().references(() => userTable.id),
  review1: text().notNull(),
  review2: text().notNull(),
  publishDate: timestamp().notNull(),
  artist: varchar().notNull(),
  album: varchar().notNull(),
});
