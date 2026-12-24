import Image from "next/image";

// Real photos of the shop and finished jobs. The first one leads.
const items = [
  {
    label: "Our laundry",
    alt: "Washing machines and dryers in the Czysty laundry",
    src: "/images/washing-machines.jpeg",
    span: "col-span-2 lg:row-span-2",
    sizes: "(max-width: 1023px) 100vw, 66vw",
  },
  {
    label: "Dry cleaning",
    alt: "Dry-cleaned clothes on hangers, wrapped and tagged",
    src: "/images/drycleaned.jpeg",
    span: "",
    sizes: "(max-width: 1023px) 50vw, 33vw",
  },
  {
    label: "Sneakers",
    alt: "A clean pair of white sneakers in clear wrapping",
    src: "/images/cleaned-sneakers.jpeg",
    span: "",
    sizes: "(max-width: 1023px) 50vw, 33vw",
  },
];

export default function Gallery() {
  return (
    <section id="gallery" className="bg-[#f1f8f2] py-16 lg:py-28">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <h2
          className="display-heading reveal mb-8 lg:mb-12"
          style={{ fontSize: "clamp(1.8rem, 5vw, 4rem)", color: "#022811" }}
        >
          Inside Czysty
        </h2>
        <div className="reveal-stagger grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4 auto-rows-[220px] lg:auto-rows-[280px]">
          {items.map((item) => (
            <figure key={item.src} className={`relative overflow-hidden rounded-2xl ${item.span}`}>
              <Image src={item.src} alt={item.alt} fill className="object-cover" sizes={item.sizes} />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1.5 font-body text-[14px] font-medium text-czysty-black">
                {item.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
