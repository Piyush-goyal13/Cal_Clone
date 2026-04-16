import { prisma } from "./prisma";

// Single-user assumption per the assignment brief: the admin UI always
// acts as the seeded default user. If you later add auth, this is the
// one function to change.
export async function getDefaultUser() {
  const user = await prisma.user.findFirst({
    orderBy: { createdAt: "asc" },
  });
  if (!user) {
    throw new Error(
      "No user in database. Run `npm run db:seed` to create the default user.",
    );
  }
  return user;
}
