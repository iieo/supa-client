import { eq } from 'drizzle-orm';
import { db } from '..';
import { UserModel, userTable } from '../schema';
import { verifyPassword } from '../crypto';

export async function dbGetUserByEmailAndPassword({
  email,
  password,
}: {
  email: string;
  password: string;
}): Promise<UserModel | undefined> {
  const userRows = await db.select().from(userTable).where(eq(userTable.email, email));
  const maybeUser = userRows[0];

  if (maybeUser === undefined) {
    return undefined;
  }

  const passwordVerified = await verifyPassword(password, maybeUser.passwordHash);
  if (!passwordVerified) {
    return undefined;
  }

  return maybeUser;
}
