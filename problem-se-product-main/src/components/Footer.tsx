import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-foreground py-8">
      <div className="container">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <MessageCircle className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-lg text-background">Chhotu</span>
          </Link>
          <p className="text-xs text-background/50">© 2026 Chhotu. Made with ❤️ in India.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
