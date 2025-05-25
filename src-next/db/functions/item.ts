import { eq } from 'drizzle-orm';
import { db } from '..';
import { ItemModel, itemTable } from '../schema';

export async function dbGetItemById({
  itemId,
}: {
  itemId: string;
}): Promise<ItemModel | undefined> {
  const items = await db.select().from(itemTable).where(eq(itemTable.id, itemId));
  return items[0];
}

export async function dbGetItemsByUserId({ userId }: { userId: string }): Promise<ItemModel[]> {
  const items = await db.select().from(itemTable).where(eq(itemTable.userId, userId));
  return items;
}
