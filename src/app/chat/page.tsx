import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChatClient } from "@/components/chat/chat-client";
import { isOpenAIOAuthConfigured } from "@/lib/env";

export default async function ChatPage() {
  const session = await auth();
  const oauthEnabled = isOpenAIOAuthConfigured();

  if (oauthEnabled && !session?.user?.id) {
    redirect("/api/auth/signin");
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <ChatClient />
    </main>
  );
}
