import { Link } from "react-router-dom";
import { Monitor, Armchair, Sparkles, Shirt, Gift } from "lucide-react";

const categories = [
  { name: "Electronics", icon: Monitor, path: "/electronics", bg: "bg-blue-50", iconColor: "text-blue-500" },
  { name: "Furniture", icon: Armchair, path: "/furniture", bg: "bg-amber-50", iconColor: "text-amber-600" },
  { name: "Beauty", icon: Sparkles, path: "/beauty", bg: "bg-pink-50", iconColor: "text-pink-500" },
  { name: "Fashion", icon: Shirt, path: "/fashion", bg: "bg-violet-50", iconColor: "text-violet-500" },
  { name: "Gifts", icon: Gift, path: "/gifts", bg: "bg-emerald-50", iconColor: "text-emerald-500" },
];

const Categories = () => {
  return (
    <section className="py-16 md:py-24 bg-chhotu-cream">
      <div className="container">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-3">
            Browse by Category
          </h2>
          <p className="text-muted-foreground">Or just tell Chhotu what you need!</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 max-w-3xl mx-auto">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={cat.path}
              className="flex flex-col items-center gap-3 p-5 rounded-2xl bg-card shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300"
            >
              <div className={`w-14 h-14 rounded-xl ${cat.bg} flex items-center justify-center`}>
                <cat.icon className={`w-7 h-7 ${cat.iconColor}`} />
              </div>
              <span className="font-heading font-semibold text-sm text-foreground">{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
