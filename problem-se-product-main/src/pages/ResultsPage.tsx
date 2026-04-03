import { Link } from "react-router-dom";
import { ArrowLeft, Star, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const products = [
  {
    title: "ErgoFlex Lumbar Support Chair",
    price: "₹8,499",
    originalPrice: "₹12,999",
    rating: 4.5,
    reviews: 2340,
    source: "Amazon",
    reason: "Best-in-class lumbar support for 8+ hours of sitting. Adjustable height and tilt.",
    image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400&h=400&fit=crop",
    highlighted: true,
  },
  {
    title: "Wakefit Ortho Memory Foam Mattress",
    price: "₹12,999",
    originalPrice: "₹18,999",
    rating: 4.3,
    reviews: 5612,
    source: "Flipkart",
    reason: "Orthopedic-grade memory foam. Relieves pressure points during sleep.",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=400&fit=crop",
    highlighted: true,
  },
  {
    title: "Dr. Ortho Ayurvedic Pain Relief Oil",
    price: "₹199",
    originalPrice: "₹299",
    rating: 4.1,
    reviews: 8923,
    source: "Amazon",
    reason: "Quick topical relief with natural ingredients. Bestseller in pain relief.",
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop",
    highlighted: true,
  },
  {
    title: "JEEVIKA Back Posture Corrector Belt",
    price: "₹499",
    originalPrice: "₹999",
    rating: 3.9,
    reviews: 1204,
    source: "Flipkart",
    reason: "Improves posture gradually. Comfortable to wear under clothes.",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop",
    highlighted: false,
  },
  {
    title: "Fitkit Yoga Mat for Back Stretching",
    price: "₹599",
    originalPrice: "₹899",
    rating: 4.2,
    reviews: 3456,
    source: "Amazon",
    reason: "Perfect for daily back stretches. Non-slip, extra thick padding.",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=400&fit=crop",
    highlighted: false,
  },
];

const ResultsPage = () => {
  const topProducts = products.filter((p) => p.highlighted);
  const moreProducts = products.filter((p) => !p.highlighted);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="container py-6 md:py-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-6">
            <Link to="/chat" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <span className="text-sm text-muted-foreground">Results for: </span>
            <span className="text-sm font-semibold text-foreground">"Back pain while working"</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-2">
            Best Products for Back Pain While Sitting
          </h1>
          <p className="text-muted-foreground mb-8">
            Chhotu's top picks from across platforms — explained simply.
          </p>

          {/* Top 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {topProducts.map((product, i) => (
              <div
                key={product.title}
                className="relative rounded-2xl bg-card shadow-card hover:shadow-card-hover overflow-hidden transition-all duration-300 hover:-translate-y-1 border border-border"
              >
                {i === 0 && (
                  <div className="absolute top-3 left-3 z-10 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                    🏆 Chhotu's Top Pick
                  </div>
                )}
                <div className="h-52 overflow-hidden">
                  <img src={product.image} alt={product.title} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-muted-foreground bg-secondary px-2 py-1 rounded-full">{product.source}</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-primary text-primary" />
                      <span className="text-xs font-semibold text-foreground">{product.rating}</span>
                      <span className="text-xs text-muted-foreground">({product.reviews.toLocaleString()})</span>
                    </div>
                  </div>
                  <h2 className="font-heading font-bold text-foreground mb-2 line-clamp-2">{product.title}</h2>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl font-bold text-primary">{product.price}</span>
                    <span className="text-sm text-muted-foreground line-through">{product.originalPrice}</span>
                    <span className="text-xs font-bold text-chhotu-green bg-chhotu-green-light px-2 py-0.5 rounded-full">
                      {Math.round((1 - parseInt(product.price.replace(/[₹,]/g, "")) / parseInt(product.originalPrice.replace(/[₹,]/g, ""))) * 100)}% off
                    </span>
                  </div>
                  <p className="text-sm text-chhotu-green bg-chhotu-green-light px-3 py-2 rounded-lg mb-3">
                    💡 {product.reason}
                  </p>
                  <Button variant="outline" className="w-full gap-2">
                    <ExternalLink className="w-4 h-4" />
                    View on {product.source}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* More options */}
          {moreProducts.length > 0 && (
            <>
              <h2 className="text-xl font-heading font-bold text-foreground mb-4">More Options</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {moreProducts.map((product) => (
                  <div key={product.title} className="flex gap-4 p-4 rounded-xl bg-card border border-border hover:shadow-card transition-all">
                    <img src={product.image} alt={product.title} className="w-20 h-20 rounded-lg object-cover flex-shrink-0" loading="lazy" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading font-bold text-sm text-foreground line-clamp-1">{product.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-bold text-primary">{product.price}</span>
                        <span className="text-xs text-muted-foreground line-through">{product.originalPrice}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{product.source}</span>
                        <span className="text-xs text-muted-foreground">⭐ {product.rating}</span>
                      </div>
                      <p className="text-xs text-chhotu-green mt-1">💡 {product.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ResultsPage;
