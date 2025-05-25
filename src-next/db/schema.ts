import { pgSchema, text, timestamp, uuid } from 'drizzle-orm/pg-core';

// TODO: Set your own schema name here, instead of public
export const exampleSchema = pgSchema('example');

// We choose user_entity to not have naming conflicts with the default user table of postgres
export const userTable = exampleSchema.table('user_entity', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  // We do not need a salt here as our hashing library 'bcrypt' already takes care of that
  passwordHash: text('password_hash').notNull(),
  // IMPORTANT: Every table must have a created_at column
  createdAt: timestamp('created_at').defaultNow(),
});
export type InsertUserModel = typeof userTable.$inferInsert;
export type UserModel = typeof userTable.$inferSelect;
export type ObscuredUser = Omit<UserModel, 'passwordHash'>;

export const itemTable = exampleSchema.table('item', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => userTable.id),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
});

export type InsertItemModel = typeof itemTable.$inferInsert;
export type ItemModel = typeof itemTable.$inferSelect;
