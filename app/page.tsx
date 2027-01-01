import Support from "@/components/Support";
import Navbar from "@/components/Navbar";
import ServiceCards from "@/components/ServiceCards";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main
        className="flex-1"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, #eae3ff, transparent 76%), linear-gradient(#faf9ff, #f6f3ff 68%, white)",
        }}
      >
        <ServiceCards />
      </main>
      <Support />
    </div>
  );
}
