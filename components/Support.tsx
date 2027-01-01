"use client";

import { useRef, useState } from "react";
import { Bot, MessageCircleMore, X } from "lucide-react";

const links = ["About us", "Contact us", "Help", "Privacy"] as const;
const english = [
  ["What services are available?", "Cleaning, AC repair, plumbing, electrical work, painting, carpentry, appliance repair and pest control."],
  ["Do I need an account?", "No. Staff Login is for the operations team only."],
  ["Is my preferred date confirmed?", "Your preferred date is a suggestion. The team will confirm availability separately."],
];

export default function Support({hi}: {hi:boolean}) {
  const titles = hi ? ["हमारे बारे में","संपर्क करें","सहायता","गोपनीयता"] : links;
  const questions = hi ? [
    ["कौन सी सेवाएँ उपलब्ध हैं?", "सफ़ाई, एसी मरम्मत, प्लंबिंग, बिजली, पेंटिंग, बढ़ई, उपकरण मरम्मत और कीट नियंत्रण।"],
    ["क्या मुझे अकाउंट बनाना होगा?", "नहीं। स्टाफ़ लॉगिन सिर्फ़ हमारी टीम के लिए है।"],
    ["क्या मेरी तारीख तय हो गई है?", "यह आपकी पसंदीदा तारीख है। टीम उपलब्धता की पुष्टि अलग से करेगी।"],
  ] : english;
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<(typeof links)[number]>("About us");
  const [chat, setChat] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  function open(label: typeof panel) {
    setPanel(label);
    setChat(false);
    dialog.current?.showModal();
  }

  return (
    <>
      <footer className="border-t border-violet-100 bg-white text-sm text-gray-600">
        <div className="mx-auto flex max-w-7xl flex-col-reverse gap-3 py-6 pl-6 pr-24 md:flex-row md:items-center md:justify-between">
          <span>© 2027 Fixora</span>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map(label => (
              <button key={label} onClick={() => open(label)}
                className="cursor-pointer hover:text-violet-700 hover:underline">
                {titles[links.indexOf(label)]}
              </button>
            ))}
          </nav>
        </div>
      </footer>

      <aside className="fixed bottom-4 right-4 z-40 sm:right-6"
        onKeyDown={e => { if (e.key === "Escape") setChat(false); }}>
        <button aria-label={chat ? (hi?"बंद करें":"Close chat") : (hi?"चैट खोलें":"Open chat")} aria-expanded={chat}
          onClick={() => setChat(!chat)}
          className="grid size-14 cursor-pointer place-items-center rounded-full bg-[#6540dd] text-white shadow-lg transition hover:bg-violet-800">
          {chat ? <X /> : <MessageCircleMore size={29} />}
        </button>
        {chat && (
          <section aria-label="Quick answers"
            className="absolute bottom-17 right-0 max-h-[75dvh] w-[min(330px,90vw)] overflow-auto rounded-3xl border border-violet-100 bg-white p-5 shadow-xl">
            <h2 className="flex items-center gap-2 text-lg font-bold text-violet-700">
              <Bot /> {hi?"Fixora सहायक":"Fixora assistant"}
            </h2>
            <p className="my-3 text-sm text-gray-600">{hi?"नमस्ते! तुरंत जवाब पाने के लिए सवाल चुनें।":"Hi! Pick a question for a quick answer."}</p>
            {questions.map(([question], index) => (
              <button key={question} onClick={() => setSelected(index)}
                aria-pressed={selected === index}
                className="mb-2 w-full cursor-pointer rounded-xl bg-violet-50 p-3 text-left text-sm text-violet-800 hover:bg-violet-100 aria-pressed:bg-violet-100">
                {question}
              </button>
            ))}
            <p role="status" className="my-2 text-sm leading-6">
              {selected !== null && questions[selected][1]}
            </p>
            <button onClick={() => open("Contact us")} className="cursor-pointer font-medium text-violet-700">
              {hi?"संपर्क करें →":"Contact us →"}
            </button>
          </section>
        )}
      </aside>

      <dialog ref={dialog} aria-labelledby="support-title"
        className="m-auto w-[min(440px,92vw)] rounded-3xl bg-white p-6 text-gray-700 shadow-xl backdrop:bg-black/40">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="support-title" className="text-xl font-bold">{titles[links.indexOf(panel)]}</h2>
          <button aria-label="Close" className="cursor-pointer" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        {panel === "About us" && <p>{hi?"Fixora पर घरेलू सेवाओं का अनुरोध करें और अपने इलाके के सेवा प्रदाता से जुड़ें।":"Fixora helps you request home services and connect with a suitable provider in your area."}</p>}
        {panel === "Privacy" && <p>{hi?"इस प्रीव्यू में चैट के सवाल और संपर्क फ़ॉर्म की जानकारी सर्वर पर नहीं भेजी जाती।":"This preview does not send chat questions or contact drafts to a server. Please use test details only."}</p>}
        {panel === "Help" && questions.map(([q,a]) => (
          <details key={q} className="border-t border-gray-100 py-3">
            <summary className="cursor-pointer font-medium">{q}</summary>
            <p className="mt-2 text-sm">{a}</p>
          </details>
        ))}
        {panel === "Contact us" && (
          <div className="grid gap-3">
            <p className="text-sm">{hi?"यह प्रीव्यू है। अभी संदेश भेजने की सुविधा उपलब्ध नहीं है।":"Preview only. Message delivery is not connected yet."}</p>
            <label>{hi?"फ़ोन नंबर":"Phone number"}<input type="tel" className="mt-1 w-full rounded-xl border border-gray-300 p-3" /></label>
            <label>{hi?"संदेश":"Message"}<textarea rows={3} className="mt-1 w-full rounded-xl border border-gray-300 p-3" /></label>
            <button disabled className="rounded-xl bg-violet-100 p-3 text-violet-700">{hi?"संदेश भेजें":"Send message"}</button>
          </div>
        )}
      </dialog>
    </>
  );
}
