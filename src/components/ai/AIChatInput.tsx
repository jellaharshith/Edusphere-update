import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Loader2 } from "lucide-react";

interface AIChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
}

export function AIChatInput({ onSend, isLoading, placeholder }: AIChatInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = () => {
    const text = input.trim();
    if (!text || isLoading) return;
    onSend(text);
    setInput("");
  };

  return (
    <div className="border-t bg-white p-4">
      <div className="flex items-center gap-2 max-w-3xl mx-auto">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSubmit()}
          placeholder={placeholder ?? "Ask EduBot anything..."}
          className="flex-1"
          disabled={isLoading}
        />
        <Button
          onClick={handleSubmit}
          size="icon"
          disabled={isLoading || !input.trim()}
          className="bg-edu-primary hover:bg-edu-primary/90"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
