import { Shield, Scale, MessageCircle } from "lucide-react";

const points = [
  {
    icon: Scale,
    title: "Works across platforms",
    description: "Chhotu compares products from Amazon, Flipkart, Myntra, and more — all in one place.",
  },
  {
    icon: Shield,
    title: "No bias toward any site",
    description: "We don't push any one platform. You get genuinely the best option for your need.",
  },
  {
    icon: MessageCircle,
    title: "Explains every recommendation",
    description: "No confusing specs. Chhotu tells you WHY a product is right for you, in simple words.",
  },
];

const TrustSection = () => {
  return (
    <section className="py-16 md:py-24">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-3">
            Why Trust Chhotu?
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Like a helpful shopkeeper who actually wants to find the right thing for you
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {points.map((point) => (
            <div
              key={point.title}
              className="flex flex-col items-center text-center p-6 rounded-2xl border border-border bg-card hover:border-primary/30 transition-colors duration-300"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <point.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-heading font-bold text-foreground mb-2">{point.title}</h3>
              <p className="text-sm text-muted-foreground">{point.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
