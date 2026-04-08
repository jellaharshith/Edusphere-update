import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Send, Paperclip, MoreVertical, Loader2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { Tables } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

type ConvRow = Tables<"conversations">;
type MsgRow = Tables<"messages">;

interface MessageBubble {
  id: string;
  content: string;
  timestamp: string;
  isOwnMessage: boolean;
}

interface PendingMessage {
  id: string;
  conversationId: string;
  content: string;
  timestamp: string;
}

interface ConversationUI {
  id: string;
  participant: {
    name: string;
    role: string;
    university: string;
    avatar: string;
    initials: string;
  };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: MessageBubble[];
}

function formatMsgTime(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function buildConversationUI(c: ConvRow, messages: MsgRow[]): ConversationUI {
  const sorted = [...messages].sort(
    (a, b) => new Date(a.sent_at).getTime() - new Date(b.sent_at).getTime()
  );
  return {
    id: c.id,
    participant: {
      name: c.contact_name,
      role: c.contact_role ?? "",
      university: c.contact_university ?? "",
      avatar: c.contact_avatar_url ?? "",
      initials: c.contact_initials ?? "",
    },
    lastMessage: c.last_message_preview ?? "",
    lastMessageTime: c.last_message_at ? formatMsgTime(c.last_message_at) : "",
    unreadCount: c.unread_count,
    messages: sorted.map((m) => ({
      id: m.id,
      content: m.content,
      timestamp: formatMsgTime(m.sent_at),
      isOwnMessage: m.sender_is_user,
    })),
  };
}

const Messages = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingMessages, setPendingMessages] = useState<PendingMessage[]>([]);

  const {
    data: convRows = [],
    isLoading,
    isError: conversationsError,
    error: conversationsErrObj,
    refetch: refetchConversations,
  } = useQuery({
    queryKey: ["conversations", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("user_id", user!.id)
        .order("last_message_at", { ascending: false, nullsFirst: false });
      if (error) throw error;
      return (data ?? []) as ConvRow[];
    },
  });

  const convIds = useMemo(() => convRows.map((c) => c.id), [convRows]);

  const {
    data: messageRows = [],
    isError: messagesError,
    error: messagesErrObj,
    refetch: refetchMessages,
  } = useQuery({
    queryKey: ["messages", user?.id, convIds.join(",")],
    enabled: !!user?.id && convIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .in("conversation_id", convIds)
        .order("sent_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as MsgRow[];
    },
  });

  useEffect(() => {
    if (!conversationsError && !messagesError) return;
    const rawError = conversationsErrObj ?? messagesErrObj;
    toast({
      title: "Could not load messages",
      description: rawError instanceof Error ? rawError.message : "Please refresh and try again.",
      variant: "destructive",
    });
  }, [conversationsError, messagesError, conversationsErrObj, messagesErrObj, toast]);

  const messagesByConv = useMemo(() => {
    const map = new Map<string, MsgRow[]>();
    for (const m of messageRows) {
      const arr = map.get(m.conversation_id) ?? [];
      arr.push(m);
      map.set(m.conversation_id, arr);
    }
    return map;
  }, [messageRows]);

  const conversations: ConversationUI[] = useMemo(
    () =>
      convRows.map((c) => buildConversationUI(c, messagesByConv.get(c.id) ?? [])),
    [convRows, messagesByConv]
  );

  useEffect(() => {
    if (conversations.length > 0 && !selectedId) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  const selectedConversation = conversations.find((c) => c.id === selectedId) ?? null;
  const pendingForSelected = pendingMessages.filter((m) => m.conversationId === selectedId);

  const sendMutation = useMutation({
    mutationFn: async ({ conversationId, text }: { conversationId: string; text: string }) => {
      const { error: e1 } = await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_is_user: true,
        content: text,
      });
      if (e1) throw e1;
      const { error: e2 } = await supabase
        .from("conversations")
        .update({
          last_message_preview: text,
          last_message_at: new Date().toISOString(),
          unread_count: 0,
        })
        .eq("id", conversationId);
      if (e2) throw e2;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["messages", user?.id] });
    },
    onError: () => {
      toast({
        title: "Message failed",
        description: "Could not send message. Please retry.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;
    const text = newMessage.trim();
    const tempId = `pending-${Date.now()}`;
    setPendingMessages((prev) => [
      ...prev,
      {
        id: tempId,
        conversationId: selectedConversation.id,
        content: text,
        timestamp: "Sending...",
      },
    ]);
    setNewMessage("");
    sendMutation.mutate(
      { conversationId: selectedConversation.id, text },
      {
        onSettled: () => {
          setPendingMessages((prev) => prev.filter((m) => m.id !== tempId));
        },
      }
    );
  };

  const filteredConversations = conversations.filter(
    (conv) =>
      conv.participant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.participant.university.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      <div className="flex">
        <DashboardSidebar />
        <main className="flex-1 flex h-[calc(100vh-64px)]">
          <div className="w-80 bg-white border-r flex flex-col">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold mb-3">Messages</h2>
              {(conversationsError || messagesError) && (
                <div className="mb-3 rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700 flex items-center justify-between gap-2">
                  <span>Failed to sync messages.</span>
                  <Button
                    variant="outline"
                    size="sm"
                    type="button"
                    onClick={() => {
                      void refetchConversations();
                      void refetchMessages();
                    }}
                  >
                    Retry
                  </Button>
                </div>
              )}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {isLoading && (
                <div className="p-4 space-y-3">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              )}
              {!isLoading && conversations.length === 0 && (
                <div className="p-6 text-center">
                  <MessageSquare className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-700 mb-1">No conversations yet</p>
                  <p className="text-xs text-gray-500">Messages from professors and coordinators will appear here.</p>
                </div>
              )}
              {!isLoading && conversations.length > 0 && filteredConversations.length === 0 && (
                <p className="p-4 text-sm text-gray-500">No conversations match your search.</p>
              )}
              {filteredConversations.map((conversation) => (
                <div
                  key={conversation.id}
                  onClick={() => setSelectedId(conversation.id)}
                  className={cn(
                    "p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors",
                    selectedId === conversation.id && "bg-blue-50 border-r-2 border-r-blue-500"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={conversation.participant.avatar} />
                      <AvatarFallback>{conversation.participant.initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-sm truncate">{conversation.participant.name}</h3>
                        {conversation.unreadCount > 0 && (
                          <Badge className="bg-red-500 text-white text-xs px-1.5 py-0.5 h-5">
                            {conversation.unreadCount}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-1">{conversation.participant.role}</p>
                      <p className="text-xs text-gray-500 mb-1">{conversation.participant.university}</p>
                      <p className="text-sm text-gray-600 truncate">{conversation.lastMessage}</p>
                      <p className="text-xs text-gray-400 mt-1">{conversation.lastMessageTime}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedConversation ? (
            <div className="flex-1 flex flex-col bg-white">
              <div className="p-4 border-b bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={selectedConversation.participant.avatar} />
                      <AvatarFallback>{selectedConversation.participant.initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-medium">{selectedConversation.participant.name}</h3>
                      <p className="text-sm text-gray-500">
                        {selectedConversation.participant.role} • {selectedConversation.participant.university}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {selectedConversation.messages.length === 0 && (
                  <p className="text-sm text-gray-500">No messages in this conversation yet.</p>
                )}
                {[...selectedConversation.messages, ...pendingForSelected.map((m) => ({
                  id: m.id,
                  content: m.content,
                  timestamp: m.timestamp,
                  isOwnMessage: true,
                }))].map((message) => (
                  <div
                    key={message.id}
                    className={cn("flex", message.isOwnMessage ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[70%] rounded-lg p-3",
                        message.isOwnMessage ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-900"
                      )}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p
                        className={cn(
                          "text-xs mt-1",
                          message.isOwnMessage ? "text-blue-100" : "text-gray-500"
                        )}
                      >
                        {message.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t bg-white">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" type="button">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleSendMessage}
                    size="sm"
                    className="bg-blue-500 hover:bg-blue-600"
                    type="button"
                    disabled={sendMutation.isPending || !newMessage.trim()}
                  >
                    {sendMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {conversations.length === 0 ? "No messages yet" : "No conversation selected"}
                </h3>
                <p className="text-gray-500">
                  {conversations.length === 0
                    ? "When you connect with professors or coordinators, your conversations will appear here."
                    : "Choose a conversation from the list to start messaging"}
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Messages;
