import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Bot, User, BookOpen, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import BookCard from "@/components/BookCard";
import { useAiChat, useGetAiRecommendations } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

interface Message { role: "user" | "assistant"; content: string; }

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm your BookCart AI assistant. I can help you find books, make recommendations, and answer any book-related questions. What are you looking for today?" }
  ]);
  const [input, setInput] = useState("");
  const [preferences, setPreferences] = useState("");
  const [showRecommend, setShowRecommend] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const chat = useAiChat();
  const recommend = useGetAiRecommendations();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chat.isPending]);

  function handleSend() {
    if (!input.trim() || chat.isPending) return;
    const userMsg: Message = { role: "user", content: input };
    const history = messages.slice(-8);
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    chat.mutate({ data: { message: input, history } }, {
      onSuccess: (res) => {
        setMessages(prev => [...prev, { role: "assistant", content: res.reply }]);
      },
      onError: () => {
        toast({ title: "AI is unavailable right now", variant: "destructive" });
      },
    });
  }

  function handleRecommend() {
    if (!preferences.trim()) { toast({ title: "Describe your preferences first", variant: "destructive" }); return; }
    recommend.mutate({ data: { preferences } }, {
      onSuccess: () => setShowRecommend(true),
    });
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="font-serif text-3xl font-bold mb-2">AI Book Assistant</h1>
          <p className="text-muted-foreground">Powered by AI — find your perfect book, get recommendations, and more</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Chat */}
          <div className="flex flex-col">
            <h2 className="font-semibold mb-4 flex items-center gap-2"><Bot className="w-4 h-4 text-primary" /> Chat Assistant</h2>
            <div className="bg-card border border-card-border rounded-2xl flex flex-col h-[500px]">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <AnimatePresence initial={false}>
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                      data-testid={`message-${i}`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${msg.role === "assistant" ? "bg-primary text-white" : "bg-muted"}`}>
                        {msg.role === "assistant" ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                      </div>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${msg.role === "assistant" ? "bg-muted text-foreground" : "bg-primary text-primary-foreground"}`}>
                        {msg.content}
                      </div>
                    </motion.div>
                  ))}
                  {chat.isPending && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                      <div className="bg-muted rounded-2xl px-4 py-3 flex gap-1 items-center">
                        {[0,1,2].map(i => (
                          <motion.div key={i} className="w-1.5 h-1.5 bg-muted-foreground rounded-full"
                            animate={{ opacity: [0.3,1,0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: i*0.2 }} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-border flex gap-2">
                <Input
                  data-testid="input-chat-message"
                  placeholder="Ask about books, genres, authors..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                  disabled={chat.isPending}
                />
                <Button size="icon" onClick={handleSend} disabled={chat.isPending || !input.trim()} data-testid="button-send-chat">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="flex flex-col">
            <h2 className="font-semibold mb-4 flex items-center gap-2"><BookOpen className="w-4 h-4 text-primary" /> AI Book Recommendations</h2>
            <div className="bg-card border border-card-border rounded-2xl p-5 flex flex-col gap-4">
              <p className="text-sm text-muted-foreground">Describe your preferences and our AI will find the perfect books for you.</p>
              <Textarea
                data-testid="input-preferences"
                placeholder="e.g. I love fantasy novels with strong female protagonists and complex magic systems..."
                value={preferences}
                onChange={e => setPreferences(e.target.value)}
                rows={4}
              />
              <Button onClick={handleRecommend} disabled={recommend.isPending || !preferences.trim()} className="gap-2 self-start" data-testid="button-get-recommendations">
                {recommend.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Get Recommendations
              </Button>

              {recommend.isPending && (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <div className="grid grid-cols-3 gap-2">
                    {Array.from({length:3}).map((_,i) => <Skeleton key={i} className="aspect-[2/3] rounded-lg" />)}
                  </div>
                </div>
              )}

              {showRecommend && recommend.data && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-4 text-sm text-foreground leading-relaxed">
                    <p className="font-medium text-primary mb-1 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> AI Reasoning</p>
                    {recommend.data.reasoning}
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {recommend.data.recommendations.map(book => (
                      <BookCard key={book.id} book={book} />
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
