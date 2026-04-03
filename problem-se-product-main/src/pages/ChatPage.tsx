import { useState, useRef, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Send, ArrowLeft, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import chhotuMascot from "@/assets/chhotu-mascot.png";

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
      simulateConversation(initialQuery);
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

  const simulateConversation = (query: string) => {
    const userMsg: ChatMessage = { id: Date.now(), role: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const followUp: ChatMessage = {
        id: Date.now() + 1,
        role: "chhotu",
        text: "Got it! Just one thing — yeh home ke liye hai ya office ke liye? 🤔",
        quickReplies: ["Home", "Office", "Travel"],
      };
      setMessages((prev) => [...prev, followUp]);
      setIsTyping(false);
    }, 1200);
  };

  const handleSend = (text?: string) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");

    const userMsg: ChatMessage = { id: Date.now(), role: "user", text: msg };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const response: ChatMessage = {
        id: Date.now() + 1,
        role: "chhotu",
        text: "Badhiya! Maine top products dhundhe hain aapke liye. Dekho yeh options: 👇",
        products: demoProducts,
      };
      setMessages((prev) => [...prev, response]);
      setIsTyping(false);
    }, 1500);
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
