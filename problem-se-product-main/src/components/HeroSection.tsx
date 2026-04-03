import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import chhotuMascot from "@/assets/chhotu-mascot.png";

const quickChips = [
  "Back pain while sitting",
  "Gift under ₹2000",
  "Oily skin care",
  "Best laptop for students",
  "Home office chair",
];

const HeroSection = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (q?: string) => {
    const text = q || query;
    if (text.trim()) {
      navigate(`/chat?q=${encodeURIComponent(text.trim())}`);
    }
  };

  return (
    <section className="relative overflow-hidden py-12 md:py-20 lg:py-28">
      {/* Warm gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-chhotu-orange-light to-background -z-10" />
      <div className="absolute top-10 right-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />

      <div className="container">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
          {/* Left content */}
          <div className="flex-1 text-center lg:text-left">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-heading font-extrabold text-foreground leading-tight mb-4">
              Tell us your problem.{" "}
              <span className="text-gradient-primary">Chhotu finds the right product.</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
              Your AI shopping assistant — just describe what you need, and Chhotu recommends the best products from across platforms. No bias, no confusion.
            </p>

            {/* Chat input */}
            <div className="relative max-w-lg mx-auto lg:mx-0">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="My back hurts while working long hours…"
                className="w-full h-14 pl-5 pr-14 rounded-2xl border-2 border-primary/20 bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-card text-sm md:text-base"
              />
              <Button
                variant="hero"
                size="icon"
                className="absolute right-2 top-2 h-10 w-10 rounded-xl"
                onClick={() => handleSubmit()}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>

            {/* Quick chips */}
            <div className="flex flex-wrap gap-2 mt-4 justify-center lg:justify-start">
              {quickChips.map((chip) => (
                <Button
                  key={chip}
                  variant="chip"
                  size="chip"
                  onClick={() => handleSubmit(chip)}
                >
                  {chip}
                </Button>
              ))}
            </div>
          </div>

          {/* Right mascot */}
          <div className="flex-shrink-0 animate-float">
            <img
              src={chhotuMascot}
              alt="Chhotu - Your AI shopping assistant"
              className="w-48 h-48 md:w-64 md:h-64 lg:w-80 lg:h-80 object-contain drop-shadow-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
