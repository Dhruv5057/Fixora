
import { ArrowUpRight, Sparkles } from "lucide-react";

export const services = [
  "Cleaning", "AC Repair", "Plumbing", "Electrician",
  "Painting", "Carpentry", "Appliance Repair", "Pest Control",
] as const;

type Props = {
  hi: boolean; labels: readonly string[]; indices: number[];
  onSelect?: (service: (typeof services)[number]) => void;
};

export default function ServiceCards({ hi, labels, indices, onSelect }: Props) {
  return (
    <section
      aria-labelledby="services-title"
      className="mx-auto w-[90%] max-w-270 py-12 text-center md:py-16"
    >
      <h1
        id="services-title"
        className="text-4xl font-bold tracking-tight text-[#211e30] md:text-5xl lg:text-[56px]"
      >
        {(hi ? "आपको किस " : "What do you need ")}
        <span className="relative inline-block text-[#6741dc]">
          {hi ? "सेवा की ज़रूरत है?" : "help with?"}
          <Sparkles
            aria-hidden="true"
            className="absolute -right-6 -top-1 size-5 fill-[#ad91ff] text-[#ad91ff] md:-right-8 md:size-6"
          />
        </span>
      </h1>
      <p className="mb-8 mt-4 text-[#68627a] md:mb-10 md:text-lg">
        {hi ? "घर पर सेवा के लिए नीचे एक विकल्प चुनें।" : "Choose a service to request a home visit."}
      </p>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5">
        {indices.map((index) => (
          <button
            key={index}
            type="button"
            disabled={!onSelect}
            onClick={() => onSelect?.(services[index])}
            className="group flex flex-col items-center justify-between rounded-3xl border border-[#eeeaf7] bg-white p-3 text-[#211e30] shadow-sm transition hover:-translate-y-1 hover:border-purple-300 hover:text-purple-700 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-purple-600 enabled:cursor-pointer sm:p-5"
          >
            <span
              aria-hidden="true"
              className="mb-4 block aspect-square w-full max-w-36 bg-no-repeat transition-transform group-hover:scale-105"
              style={{
                backgroundImage: "url('/services.png')",
                backgroundSize: "400% 200%",
                backgroundPosition: `${((index % 4) * 100) / 3}% ${index < 4 ? 0 : 100}%`,
              }}
            />
            <span className="flex w-full items-center justify-between gap-1 text-left text-sm font-semibold tracking-tight sm:text-base lg:text-lg">
              {labels[index]}
              <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-[#867d9b] sm:size-5" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
