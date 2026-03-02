import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import bcryptjs from "bcryptjs";
import { db, users, eq } from "@componenthub/db";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = LoginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        // Rate limit: 10 login attempts per email per 15 minutes
        const rl = rateLimit(`login:${email.toLowerCase()}`, 10, 15 * 60 * 1000);
        if (!rl.success) {
          throw new Error("TooManyRequests");
        }

        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .limit(1);

        if (!user || !user.passwordHash) return null;

        const isValid = await bcryptjs.compare(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.avatarUrl,
          role: user.role,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user, profile, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { id: string; role?: string }).role ?? "buyer";
      }
      // Handle GitHub OAuth sign-in
      if (account?.provider === "github" && profile) {
        const githubProfile = profile as {
          id?: number;
          login?: string;
          avatar_url?: string;
        };
        const githubId = String(githubProfile.id ?? "");
        const email = token.email;

        if (email) {
          // Upsert user
          const [existingUser] = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

          if (existingUser) {
            token.id = existingUser.id;
            token.role = existingUser.role;
          } else {
            const [newUser] = await db
              .insert(users)
              .values({
                email,
                name: token.name ?? null,
                githubId,
                avatarUrl: token.picture ?? null,
                role: "buyer",
              })
              .returning({ id: users.id, role: users.role });

            if (newUser) {
              token.id = newUser.id;
              token.role = newUser.role;
            }
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
});

// Extend types
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}
