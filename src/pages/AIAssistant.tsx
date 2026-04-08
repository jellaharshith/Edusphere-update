import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { AIChatMessages } from "@/components/ai/AIChatMessages";
import { AIChatInput } from "@/components/ai/AIChatInput";
import { Button } from "@/components/ui/button";
import { Bot, Sparkles, FileText, UserCheck, HelpCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { sendChatMessage, type ChatMessage, type UserProfileContext } from "@/lib/ai";
import { useToast } from "@/hooks/use-toast";

const QUICK_ACTIONS = [
  {
    label: "Recommend opportunities",
    icon: Sparkles,
    prompt: "Based on my profile, what are the best research opportunities and internships you'd recommend for me? Explain why each is a good fit.",
  },
  {
    label: "Draft a cover letter",
    icon: FileText,
    prompt: "Help me draft a cover letter for a research or internship application. Ask me which opportunity I'm applying to and what I'd like to highlight.",
  },
  {
    label: "Review my profile",
    icon: UserCheck,
    prompt: "Review my profile and suggest specific improvements I can make to stand out to professors and recruiters. Be honest and actionable.",
  },
  {
    label: "Help me apply",
    icon: HelpCircle,
    prompt: "Walk me through the application process. What documents do I typically need? How should I prepare? Any tips for standing out?",
  },
];

const AIAssistant = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { data: profileContext } = useQuery({
    queryKey: ["ai-profile-context", user?.id],
    enabled: !!user?.id,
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
      const updatedMessages = [...messages, userMessage];
      setMessages(updatedMessages);
      setIsLoading(true);

      try {
        const reply = await sendChatMessage(updatedMessages, profileContext, listingsContext);
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Something went wrong";
        toast({
          title: "AI Error",
          description: errorMsg,
          variant: "destructive",
        });
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Sorry, I encountered an error. Please check that the Gemini API key is configured and try again.",
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, profileContext, listingsContext, toast]
  );

  const handleQuickAction = (prompt: string) => {
    void handleSend(prompt);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <DashboardHeader />
      <div className="flex-1 flex">
        <DashboardSidebar />
        <main className="flex-1 flex flex-col h-[calc(100vh-64px)]">
          {messages.length === 0 && !isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-edu-primary to-edu-secondary flex items-center justify-center mb-6">
                <Bot className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">EduBot AI Assistant</h1>
              <p className="text-gray-500 text-center max-w-md mb-8">
                Your personal guide for finding opportunities, crafting applications, and building a standout academic profile.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                {QUICK_ACTIONS.map((action) => (
                  <Button
                    key={action.label}
                    variant="outline"
                    className="h-auto py-4 px-4 flex flex-col items-start gap-2 text-left hover:border-edu-primary hover:bg-edu-primary/5 transition-colors"
                    onClick={() => handleQuickAction(action.prompt)}
                  >
                    <action.icon className="h-5 w-5 text-edu-primary" />
                    <span className="text-sm font-medium">{action.label}</span>
                  </Button>
                ))}
              </div>

              {!import.meta.env.VITE_OPENROUTER_API_KEY && (
                <p className="mt-6 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 max-w-md text-center">
                  OpenRouter API key not configured. Add <code className="font-mono">VITE_OPENROUTER_API_KEY</code> to your <code className="font-mono">.env</code> file to enable AI features.
                </p>
              )}
            </div>
          ) : (
            <AIChatMessages messages={messages} isLoading={isLoading} />
          )}

          <AIChatInput onSend={handleSend} isLoading={isLoading} />
        </main>
      </div>
    </div>
  );
};

export default AIAssistant;
