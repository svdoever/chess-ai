"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { BaseSelect } from "@/components/ui/base-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export function ChatClient() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState("gpt-4.1-mini");

  const mutation = useMutation({
    mutationFn: async (nextMessages: ChatMessage[]) => {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, model }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || "Chat failed");
      }

      return response.json() as Promise<{ message: Omit<ChatMessage, "id"> }>;
    },
    onSuccess: (data) => {
      setMessages((prev) => [...prev, { ...data.message, id: crypto.randomUUID() }]);
    },
  });

  const sendMessage = () => {
    const content = input.trim();
    if (!content || mutation.isPending) return;

    const next = [...messages, { id: crypto.randomUUID(), role: "user" as const, content }];
    setMessages(next);
    setInput("");
    mutation.mutate(next);
  };

  return (
    <Card className="mx-auto w-full max-w-4xl">
      <CardHeader>
        <CardTitle>Chat with AI Models</CardTitle>
        <CardDescription>
          Authenticated users can chat through the server-side OpenAI proxy.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-w-xs">
          <BaseSelect
            value={model}
            onChange={setModel}
            options={[
              { value: "gpt-4.1-mini", label: "gpt-4.1-mini" },
              { value: "gpt-4.1", label: "gpt-4.1" },
              { value: "gpt-5-mini", label: "gpt-5-mini" },
            ]}
            placeholder="Select model"
          />
        </div>

        <div className="max-h-96 space-y-3 overflow-y-auto rounded-md border border-slate-200 p-3">
          {messages.length === 0 ? (
            <p className="text-sm text-slate-500">No messages yet.</p>
          ) : null}
          {messages.map((message) => (
            <div key={message.id} className="rounded-md border border-slate-200 p-3 text-sm">
              <p className="mb-1 font-semibold text-slate-700">
                {message.role === "user" ? "You" : "Assistant"}
              </p>
              <p className="whitespace-pre-wrap text-slate-900">{message.content}</p>
            </div>
          ))}
        </div>

        <Textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about strategy, openings, or implementation ideas..."
        />
        <div className="flex items-center gap-3">
          <Button onClick={sendMessage} disabled={mutation.isPending}>
            {mutation.isPending ? "Thinking..." : "Send"}
          </Button>
          {mutation.error ? <p className="text-sm text-red-600">{mutation.error.message}</p> : null}
        </div>
      </CardContent>
    </Card>
  );
}
