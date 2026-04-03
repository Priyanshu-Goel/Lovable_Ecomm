import { Link } from "react-router-dom";
import { MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container flex items-center justify-between h-14 md:h-16">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <MessageCircle className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-heading font-bold text-xl text-foreground">Chhotu</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link to="/chat" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <Sparkles className="w-4 h-4" />
            How it works
          </Link>
          <Link to="/chat">
            <Button size="sm">Ask Chhotu</Button>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
