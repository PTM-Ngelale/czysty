const steps = [
  {
    title: "Pick a plan",
    body: "Choose Basic or Corporate and pay online. Register before your first drop off.",
  },
  {
    title: "Drop off your clothes",
    body: "Bring them to D-Line, Eliozu or Ozuoba. On the Corporate Plan, your first pick up is free.",
  },
  {
    title: "Get them back clean",
    body: "Each batch takes 6 to 7 days. Our deliveries go out on Wednesdays and Saturdays.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-16 lg:py-28">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <h2
          className="display-heading reveal mb-10 lg:mb-14"
          style={{ fontSize: "clamp(1.8rem, 5vw, 4rem)", color: "#022811" }}
        >
          How it works
        </h2>
        <ol className="reveal-stagger grid md:grid-cols-3 gap-8 lg:gap-14">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t-2 border-czysty-green pt-5">
              <h3 className="font-display font-bold text-czysty-black text-[22px] leading-tight mb-2">
                {i + 1}. {step.title}
              </h3>
              <p className="font-body text-czysty-black/80 text-[16px] leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
