import { useState, useRef, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Send, ArrowLeft, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import chhotuMascot from "@/assets/chhotu-mascot.png";
import { askAI } from "@/lib/ai";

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
  image: string;
}

const demoProducts: Product[] = [
  {
    title: "ErgoFlex Lumbar Support Chair",
    price: "₹8,499",
    rating: 4.5,
    source: "Amazon",
    reason: "Great lumbar support for long sitting hours",
    image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=200&h=200&fit=crop",
  },
  {
    title: "Wakefit Ortho Mattress",
    price: "₹12,999",
    rating: 4.3,
    source: "Flipkart",
    reason: "Relieves back pain while sleeping",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&h=200&fit=crop",
  },
];

// The AI has no web access, so it can't return real product photos or links.
// We approximate with a curated, keyword-matched stock photo instead of a
// blind cycle through unrelated images. All URLs below are already used
// elsewhere in this app (SampleResults, ResultsPage) — nothing new is guessed.
const CURATED_IMAGES: { keywords: string[]; image: string }[] = [
  {
    keywords: ["chair", "office", "desk", "sitting", "posture cushion", "lumbar"],
    image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=200&h=200&fit=crop",
  },
  {
    keywords: ["mattress", "bed", "sleep", "pillow"],
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&h=200&fit=crop",
  },
  {
    keywords: ["oil", "balm", "ayurvedic", "cream", "gel", "spray"],
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=200&h=200&fit=crop",
  },
  {
    keywords: ["belt", "posture corrector", "brace"],
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200&h=200&fit=crop",
  },
  {
    keywords: ["yoga", "mat", "stretch", "exercise"],
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=200&h=200&fit=crop",
  },
];

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop";

function pickCuratedImage(title: string, reason: string): string {
  const haystack = `${title} ${reason}`.toLowerCase();
  const match = CURATED_IMAGES.find((entry) =>
    entry.keywords.some((keyword) => haystack.includes(keyword))
  );
  return match?.image ?? FALLBACK_IMAGE;
}

function parseAIResponse(raw: string): { reply: string; products: Product[] } | null {
  if (!raw) return null;

  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.reply === "string" && Array.isArray(parsed.products)) {
      const products: Product[] = parsed.products.map((p: any) => {
        const title = String(p.title ?? "Recommended product");
        const reason = String(p.reason ?? "");
        return {
          title,
          price: String(p.price ?? ""),
          rating: Number(p.rating ?? 4.2),
          source: String(p.source ?? "Online"),
          reason,
          image: p.image || pickCuratedImage(title, reason),
        };
      });
      return { reply: parsed.reply, products };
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

    try {
      const { text } = await askAI(query);
      const parsed = parseAIResponse(text);

      const response: ChatMessage = {
        id: Date.now() + 1,
        role: "chhotu",
        text: parsed?.reply || text || "Yahan hai kuch options aapke liye 👇",
        products: parsed?.products?.length ? parsed.products : demoProducts,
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
                      <img src={product.image} alt={product.title} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" loading="lazy" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground line-clamp-1">{product.title}</p>
                        <p className="text-sm font-bold text-primary">{product.price}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">{product.source}</span>
                          <span className="text-xs text-muted-foreground">⭐ {product.rating}</span>
                        </div>
                        <p className="text-xs text-chhotu-green mt-1">💡 {product.reason}</p>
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
