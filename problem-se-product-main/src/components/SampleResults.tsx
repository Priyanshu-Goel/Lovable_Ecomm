import { Star } from "lucide-react";

type Product = {
  title: string;
  price: string;
  rating?: number;
  source?: string;
  reason: string;
  image?: string;
};

const fallbackProducts: Product[] = [
  {
    title: "ErgoFlex Lumbar Support Chair",
    price: "₹8,499",
    rating: 4.5,
    source: "Amazon",
    reason: "Great lumbar support for long sitting hours — top rated for home offices",
    image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=300&h=300&fit=crop",
  },
  {
    title: "Wakefit Ortho Memory Foam Mattress",
    price: "₹12,999",
    rating: 4.3,
    source: "Flipkart",
    reason: "Relieves back pain while sleeping — orthopedic support built in",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=300&h=300&fit=crop",
  },
  {
    title: "Dr. Ortho Ayurvedic Pain Relief Oil",
    price: "₹199",
    rating: 4.1,
    source: "Amazon",
    reason: "Quick relief for daily back pain — trusted ayurvedic formula",
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=300&h=300&fit=crop",
  },
];

type Props = {
  results?: Product[];
  loading?: boolean;
};

const SampleResults = ({ results = [], loading = false }: Props) => {
  const products = results.length > 0 ? results : fallbackProducts;

  return (
    <section className="py-16 md:py-24 bg-chhotu-cream">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-3">
            {results.length > 0 ? "Your Recommendations" : "See Chhotu in Action"}
          </h2>

          <p className="text-muted-foreground max-w-md mx-auto">
            {results.length > 0
              ? "AI-picked products based on your problem"
              : 'Example: "My back hurts while working long hours"'}
          </p>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center text-muted-foreground">
            Thinking...
          </div>
        )}

        {/* Products */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {products.map((product, index) => (
            <div
              key={index}
              className="rounded-2xl bg-card shadow-card hover:shadow-card-hover overflow-hidden transition-all duration-300 hover:-translate-y-1"
            >
              {/* Image */}
              <div className="h-48 overflow-hidden">
                <img
                  src={
                    product.image ||
                    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300"
                  }
                  alt={product.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              {/* Content */}
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-muted-foreground bg-secondary px-2 py-1 rounded-full">
                    {product.source || "AI Pick"}
                  </span>

                  {product.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-primary text-primary" />
                      <span className="text-xs font-semibold text-foreground">
                        {product.rating}
                      </span>
                    </div>
                  )}
                </div>

                <h3 className="font-heading font-bold text-foreground text-sm mb-1 line-clamp-2">
                  {product.title}
                </h3>

                <p className="text-lg font-bold text-primary mb-2">
                  {product.price}
                </p>

                <p className="text-xs text-chhotu-green font-medium bg-chhotu-green-light px-3 py-1.5 rounded-lg">
                  💡 {product.reason}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SampleResults;