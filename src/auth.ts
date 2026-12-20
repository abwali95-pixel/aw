import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(200),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const user = await db.adminUser.findUnique({ where: { email: parsed.data.email } });
        // Compare against a dummy hash when the user is unknown so timing doesn't reveal valid emails.
        const hash = user?.passwordHash ?? "$2a$12$C6UzMDM.H6dfI/f/IKcEeO7YhJx9Yt7zF0cR3ZqgZ1Qe2lY6eQ7nW";
        const ok = await bcrypt.compare(parsed.data.password, hash);
        return user && ok ? { id: user.id, email: user.email } : null;
      },
    }),
  ],
});
