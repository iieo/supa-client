import { hash } from 'bcrypt';
import { db } from '../index';
import { userTable } from '../schema';

export async function seedUser() {
  try {
    // Hash the password
    const hashedPassword = await hash('Test1234!', 10);

    // Insert the user
    await db
      .insert(userTable)
      .values({
        email: 'test@test.com',
        passwordHash: hashedPassword,
      })
      .onConflictDoNothing();

    console.log('User seed completed successfully');
  } catch (error) {
    console.error('Error seeding user:', error);
  }
}

// Execute the seed function if this file is run directly
if (require.main === module) {
  seedUser()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Failed to seed user:', error);
      process.exit(1);
    });
}
