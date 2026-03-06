import NextAuth from "next-auth";
import type { OAuthConfig } from "next-auth/providers";
import Credentials from "next-auth/providers/credentials";
import { getEnv, isOpenAIOAuthConfigured } from "@/lib/env";

const env = getEnv();
const oauthEnabled = isOpenAIOAuthConfigured();

const openAiProvider: OAuthConfig<Record<string, string>> = {
  id: "openai",
  name: "OpenAI",
  type: "oidc",
  issuer: env.OPENAI_OAUTH_ISSUER,
  clientId: env.OPENAI_OAUTH_CLIENT_ID,
  clientSecret: env.OPENAI_OAUTH_CLIENT_SECRET,
  checks: ["pkce", "state"],
  profile(profile) {
    return {
      id: profile.sub,
      name: profile.name ?? profile.preferred_username ?? "OpenAI User",
      email: profile.email,
      image: profile.picture,
    };
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    ...(oauthEnabled ? [openAiProvider] : []),
    Credentials({
      id: "guest",
      name: "Guest",
      credentials: {},
      async authorize() {
        return { id: "guest", name: "Guest User" };
      },
    }),
  ],
  secret: env.AUTH_SECRET ?? "guest-mode-insecure-secret-change-me",
  session: {
    strategy: "jwt",
  },
  callbacks: {
    jwt({ token, profile }) {
      if (profile?.sub) {
        token.sub = profile.sub;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});
