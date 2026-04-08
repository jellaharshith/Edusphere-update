import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { AIChatMessages } from "./AIChatMessages";
import { AIChatInput } from "./AIChatInput";
import { useAIChatPanel } from "./AIChatPanelContext";
import { Bot, Sparkles, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { sendChatMessage, type ChatMessage, type UserProfileContext } from "@/lib/ai";
import { useToast } from "@/hooks/use-toast";

export { AIChatPanelProvider, useAIChatPanel } from "./AIChatPanelContext";

const PANEL_QUICK_ACTIONS = [
  { label: "Recommend for me", prompt: "Based on my profile, recommend the top 3 opportunities." },
  { label: "Review my profile", prompt: "Give me quick tips to improve my profile." },
  { label: "Draft cover letter", prompt: "Help me draft a cover letter for a research position." },
];

export function AIChatPanelSheet() {
  const { isOpen, closePanel } = useAIChatPanel();
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { data: profileContext } = useQuery({
    queryKey: ["ai-profile-context", user?.id],
    enabled: !!user?.id && isOpen,
    queryFn: async () => {
      const [profileRes, skillsRes] = await Promise.all([
        supabase.from("profiles").select("full_name, major, university_name, year, gpa, bio").eq("id", user!.id).single(),
        supabase.from("profile_skills").select("name").eq("user_id", user!.id),
      ]);
      const p = profileRes.data;
      return {
        fullName: p?.full_name ?? undefined,
        major: p?.major ?? undefined,
        university: p?.university_name ?? undefined,
        year: p?.year ?? undefined,
        gpa: p?.gpa ?? undefined,
        bio: p?.bio ?? undefined,
        skills: (skillsRes.data ?? []).map((s) => s.name),
      } satisfies UserProfileContext;
    },
  });

  const { data: listingsContext } = useQuery({
    queryKey: ["ai-listings-context"],
    enabled: isOpen,
    queryFn: async () => {
      const { data } = await supabase
        .from("listings")
        .select("title, institution, company, field, location, deadline, kind, description")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(20);
      return (data ?? []) as Record<string, unknown>[];
    },
  });

  const handleSend = useCallback(
    async (text: string) => {
      const userMessage: ChatMessage = { role: "user", content: text };
      const updated = [...messages, userMessage];
      setMessages(updated);
      setIsLoading(true);

      try {
        const reply = await sendChatMessage(updated, profileContext, listingsContext);
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Something went wrong";
        toast({ title: "AI Error", description: errorMsg, variant: "destructive" });
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Sorry, something went wrong. Please try again." },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, profileContext, listingsContext, toast]
  );

  return (
    <Sheet open={isOpen} onOpenChange={(v) => !v && closePanel()}>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-4 py-3 border-b flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-edu-primary to-edu-secondary flex items-center justify-center">
              <Bot className="h-4 w-4 text-white" />
            </div>
            <SheetTitle className="text-base">EduBot</SheetTitle>
          </div>
          <Button variant="ghost" size="icon" onClick={closePanel}>
            <X className="h-4 w-4" />
          </Button>
        </SheetHeader>

        {messages.length === 0 && !isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center px-4 gap-4">
            <Sparkles className="h-10 w-10 text-edu-primary/50" />
            <p className="text-sm text-gray-500 text-center">
              Ask me about opportunities, cover letters, or profile tips.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {PANEL_QUICK_ACTIONS.map((a) => (
                <Button
                  key={a.label}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => void handleSend(a.prompt)}
                >
                  {a.label}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <AIChatMessages messages={messages} isLoading={isLoading} />
        )}

        <AIChatInput onSend={handleSend} isLoading={isLoading} placeholder="Ask EduBot..." />
      </SheetContent>
    </Sheet>
  );
}
