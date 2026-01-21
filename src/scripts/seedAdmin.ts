import { auth } from "../lib/auth";
import { prisma } from "../lib/prisma";
import { UserRole } from "../middlewares/auth";

/**
 * Seeds the initial Admin user into the database.
 * Uses Better Auth internal API to ensure consistent password hashing 
 * and database integrity.
 */
async function seedAdmin(): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@admin.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminName = process.env.ADMIN_NAME || "System Admin";

  console.log("🚀 [SEED] Starting admin user seeding...");

  try {
    // Check for existing user to prevent duplicate seeding
    const existingUser = await prisma.user.findUnique({
      where: { email: adminEmail },
    });

    if (existingUser) {
      console.warn(`⚠️  [SEED] User with email ${adminEmail} already exists. Skipping.`);
      return;
    }

    // Register user via Better Auth Server-side API
    // This handles internal logic (sessions, account links, etc.) without HTTP overhead
    const user = await auth.api.signUpEmail({
      body: {
        email: adminEmail,
        password: adminPassword,
        name: adminName,
      },
    });

    if (!user) {
      throw new Error("Better Auth failed to create user object.");
    }

    // Elevate privileges to ADMIN and verify email
    await prisma.user.update({
      where: { email: adminEmail },
      data: {
        role: UserRole.ADMIN,
        emailVerified: true,
      },
    });

    console.log("✅ [SEED] Admin user created and verified successfully.");
  } catch (error) {
    console.error("❌ [SEED] Critical error during seeding:");
    if (error instanceof Error) {
      console.error(`Message: ${error.message}`);
    }
    process.exit(1);
  } finally {
    // Ensure database connections are closed gracefully
    await prisma.$disconnect();
  }
}

// Execute the seed function
seedAdmin();