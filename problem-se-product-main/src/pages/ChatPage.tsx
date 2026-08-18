import { useState, useRef, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Send, ArrowLeft, ShoppingBag, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import chhotuMascot from "@/assets/chhotu-mascot.png";
import { askAI, type ChatTurn } from "@/lib/ai";

interface ChatMessage {
  id: number;
  role: "user" | "chhotu";
  text: string;
  quickReplies?: string[];
  products?: Product[];
}

interface Product {
  title: string;
  price: string;
  rating: number;
  source: string;
  reason: string;
  image?: string;
  url?: string;
}

const demoProducts: Product[] = [
  {
    title: "ErgoFlex Lumbar Support Chair",
    price: "₹8,499",
    rating: 4.5,
    source: "Amazon",
    reason: "Great lumbar support for long sitting hours",
  },
  {
    title: "Wakefit Ortho Mattress",
    price: "₹12,999",
    rating: 4.3,
    source: "Flipkart",
    reason: "Relieves back pain while sleeping",
  },
];

function parseAIResponse(raw: string): { reply: string; quickReplies?: string[]; products: Product[] } | null {
  if (!raw) return null;

  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.reply === "string" && Array.isArray(parsed.products)) {
      const products: Product[] = parsed.products.map((p: any) => ({
        title: String(p.title ?? "Recommended product"),
        price: String(p.price ?? ""),
        rating: Number(p.rating ?? 4.2),
        source: String(p.source ?? "Online"),
        reason: String(p.reason ?? ""),
        image: p.image ? String(p.image) : undefined,
        url: p.url ? String(p.url) : undefined,
      }));
      const quickReplies = Array.isArray(parsed.quickReplies)
        ? parsed.quickReplies.map((q: any) => String(q)).filter(Boolean)
        : undefined;
      return { reply: parsed.reply, quickReplies, products };
    }
  } catch {
    // Not valid JSON — treat the whole response as plain text.
  }

  return null;
}

const ChatPage = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const historyRef = useRef<ChatTurn[]>([]);

  useEffect(() => {
    if (initialQuery) {
      requestAI(initialQuery);
    } else {
      setMessages([
        {
          id: 1,
          role: "chhotu",
          text: "Namaste! 🙏 Main Chhotu hoon — aapka shopping assistant. Batao, kya problem hai? Main best product dhundhta hoon!",
          quickReplies: ["Back pain", "Gift under ₹2000", "Oily skin care", "Best laptop for students"],
        },
      ]);
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const requestAI = async (query: string) => {
    const userMsg: ChatMessage = { id: Date.now(), role: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    const nextHistory: ChatTurn[] = [...historyRef.current, { role: "user", content: query }];

    try {
      const { text } = await askAI(nextHistory);
      const parsed = parseAIResponse(text);

      historyRef.current = [...nextHistory, { role: "assistant", content: text }];

      const hasProducts = !!parsed?.products.length;
      const response: ChatMessage = {
        id: Date.now() + 1,
        role: "chhotu",
        text: parsed?.reply || text || "Bataiye, main aapki kaise madad kar sakta hoon?",
        quickReplies: !hasProducts ? parsed?.quickReplies : undefined,
        products: hasProducts ? parsed.products : undefined,
      };
      setMessages((prev) => [...prev, response]);
    } catch (error) {
      console.error("AI error:", error);
      const response: ChatMessage = {
        id: Date.now() + 1,
        role: "chhotu",
        text: "Thoda issue aa gaya AI se connect karne mein. Tab tak yeh popular options dekhiye 👇",
        products: demoProducts,
      };
      setMessages((prev) => [...prev, response]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = (text?: string) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");
    requestAI(msg);
  };

  return (
    <div className="flex flex-col h-screen bg-chhotu-cream">
      {/* Chat header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <img src={chhotuMascot} alt="Chhotu" className="w-8 h-8 rounded-full bg-chhotu-orange-light object-cover" />
        <div>
          <h1 className="font-heading font-bold text-foreground text-sm">Chhotu</h1>
          <p className="text-xs text-chhotu-green font-medium">Online</p>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-chat-bubble`}>
            <div className={`max-w-[85%] ${msg.role === "user"
              ? "bg-primary text-primary-foreground rounded-2xl rounded-br-md"
              : "bg-card text-foreground rounded-2xl rounded-bl-md shadow-card"
            } px-4 py-3`}>
              <p className="text-sm leading-relaxed">{msg.text}</p>

              {/* Quick replies */}
              {msg.quickReplies && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {msg.quickReplies.map((reply) => (
                    <Button
                      key={reply}
                      variant="chip"
                      size="chip"
                      onClick={() => handleSend(reply)}
                    >
                      {reply}
                    </Button>
                  ))}
                </div>
              )}

              {/* Product cards */}
              {msg.products && (
                <div className="space-y-3 mt-3">
                  {msg.products.map((product) => (
                    <div key={product.title} className="bg-background rounded-xl p-3 flex gap-3">
                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                          loading="lazy"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground line-clamp-1">{product.title}</p>
                        <p className="text-sm font-bold text-primary">{product.price}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">{product.source}</span>
                          <span className="text-xs text-muted-foreground">⭐ {product.rating}</span>
                        </div>
                        <p className="text-xs text-chhotu-green mt-1">💡 {product.reason}</p>
                        {product.url && (
                          <a
                            href={product.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary mt-1.5 hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            View on {product.source}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  <Link to="/results">
                    <Button variant="accent" size="sm" className="w-full gap-2">
                      <ShoppingBag className="w-4 h-4" />
                      See all results
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start animate-chat-bubble">
            <div className="bg-card rounded-2xl rounded-bl-md shadow-card px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="sticky bottom-0 bg-card border-t border-border px-4 py-3 pb-safe">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type your problem..."
            className="flex-1 h-11 px-4 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-sm transition-all"
          />
          <Button size="icon" className="h-11 w-11 rounded-xl" onClick={() => handleSend()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
