import { MessageSquare, Brain, ShoppingBag } from "lucide-react";

const steps = [
  {
    icon: MessageSquare,
    title: "Tell your problem",
    description: "Just describe what you need in simple words — no technical jargon needed.",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: Brain,
    title: "Chhotu understands",
    description: "Chhotu asks smart follow-ups to understand exactly what's right for you.",
    color: "bg-chhotu-green/10 text-chhotu-green",
  },
  {
    icon: ShoppingBag,
    title: "Get best options",
    description: "Compare top products from Amazon, Flipkart & more — with clear explanations.",
    color: "bg-chhotu-saffron/10 text-chhotu-saffron",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-16 md:py-24">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-3">
            How Chhotu Works
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Three simple steps to find exactly what you need
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-4xl mx-auto">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="relative flex flex-col items-center text-center p-6 rounded-2xl bg-card shadow-card hover:shadow-card-hover transition-all duration-300"
              style={{ animationDelay: `${i * 150}ms` }}
            >
              <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                {i + 1}
              </div>
              <div className={`w-14 h-14 rounded-xl ${step.color} flex items-center justify-center mb-4`}>
                <step.icon className="w-7 h-7" />
              </div>
              <h3 className="font-heading font-bold text-lg text-foreground mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
