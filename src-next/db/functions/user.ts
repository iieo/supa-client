import { eq } from 'drizzle-orm';
import { db } from '..';
import { userTable } from '../schema';

export async function dbGetUserById({ userId }: { userId: string | undefined }) {
  if (userId === undefined) return undefined;

  const maybeUsers = await db.select().from(userTable).where(eq(userTable.id, userId));
  const maybeUser = maybeUsers[0];

  if (maybeUser === undefined) return undefined;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...obscuredUser } = maybeUser;

  return obscuredUser;
}
