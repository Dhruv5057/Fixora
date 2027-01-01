"use client";
import { useEffect, useState } from "react";
import Support from "@/components/Support";
import Navbar from "@/components/Navbar";
import ServiceCards from "@/components/ServiceCards";
import RequestForm from "@/components/RequestForm";
import { services, type Service } from "@/lib/request";

const hindi = ["सफ़ाई","एसी मरम्मत","प्लंबिंग","इलेक्ट्रीशियन","पेंटिंग","बढ़ई","उपकरण मरम्मत","कीट नियंत्रण"];
const tags = ["maid सफाई झाड़ू","air conditioner cooling एसी","plumber pipe tap नल प्लंबर","electric wiring बिजली","painter paint रंग","carpenter furniture लकड़ी","washing machine fridge oven फ्रिज","insects termite cockroach दीमक"];

export default function Home() {
  const [hi,setHi] = useState(false);
  const [selected, setSelected] = useState<Service | null>(null);
  const [query,setQuery] = useState("");
  useEffect(() => {
    try { if(localStorage.getItem("fixora-lang")==="hi") setHi(true); } catch {}
  }, []);
  useEffect(() => {document.documentElement.lang=hi?"hi":"en"},[hi]);
  function toggle() {
    try { localStorage.setItem("fixora-lang",hi?"en":"hi"); } catch {}
    setHi(!hi);
    setQuery("");
  }
  const labels: readonly string[] = hi ? hindi : services;
  const term = query.trim().toLowerCase();
  const indices = services.map((_,i)=>i).filter(i=>
    [services[i],hindi[i],tags[i]].join(" ").toLowerCase().includes(term)
  );
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar choose={name => setSelected(services[labels.indexOf(name)])} hi={hi} toggle={toggle} query={query} change={setQuery} matches={indices.map(i=>labels[i])} />
      <main
        className="flex-1"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, #eae3ff, transparent 76%), linear-gradient(#faf9ff, #f6f3ff 68%, white)",
        }}
      >
        <ServiceCards onSelect={setSelected} hi={hi} labels={labels} indices={indices} />
        {term && <div className="pb-10 text-center">
          {!indices.length && <p role="status">{hi?"कोई सेवा नहीं मिली।":"No matching services."}</p>}
          <button className="cursor-pointer text-violet-700 underline" onClick={()=>setQuery("")}>{hi?"सभी सेवाएँ दिखाएँ":"Show all services"}</button>
        </div>}
      </main>
      <Support hi={hi} />
      {selected && <RequestForm initial={selected} hi={hi} labels={labels} dismiss={() => setSelected(null)} />}
    </div>
  );
}
