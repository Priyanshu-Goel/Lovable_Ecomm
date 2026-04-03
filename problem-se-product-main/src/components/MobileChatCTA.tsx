import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const MobileChatCTA = () => {
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:hidden animate-slide-up">
      <Link to="/chat">
        <Button variant="hero" className="w-full h-14 rounded-2xl shadow-warm-lg gap-2 text-base">
          <MessageCircle className="w-5 h-5" />
          Ask Chhotu
        </Button>
      </Link>
    </div>
  );
};

export default MobileChatCTA;
