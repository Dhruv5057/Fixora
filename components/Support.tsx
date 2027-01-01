"use client";

import { useRef, useState } from "react";
import { Bot, MessageCircleMore, X } from "lucide-react";

const links = ["About us", "Contact us", "Help", "Privacy"] as const;
const questions = [
  ["What services are available?", "Cleaning, AC repair, plumbing, electrical work, painting, carpentry, appliance repair and pest control."],
  ["Do I need an account?", "No. Staff Login is for the operations team only."],
  ["Is my preferred date confirmed?", "Your preferred date is a suggestion. The team will confirm availability separately."],
];

export default function Support() {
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
                {label}
              </button>
            ))}
          </nav>
        </div>
      </footer>

      <aside className="fixed bottom-4 right-4 z-40 sm:right-6"
        onKeyDown={e => { if (e.key === "Escape") setChat(false); }}>
        <button aria-label={chat ? "Close chat" : "Open chat"} aria-expanded={chat}
          onClick={() => setChat(!chat)}
          className="grid size-14 cursor-pointer place-items-center rounded-full bg-[#6540dd] text-white shadow-lg transition hover:bg-violet-800">
          {chat ? <X /> : <MessageCircleMore size={29} />}
        </button>
        {chat && (
          <section aria-label="Quick answers"
            className="absolute bottom-17 right-0 max-h-[75dvh] w-[min(330px,90vw)] overflow-auto rounded-3xl border border-violet-100 bg-white p-5 shadow-xl">
            <h2 className="flex items-center gap-2 text-lg font-bold text-violet-700">
              <Bot /> Fixora assistant
            </h2>
            <p className="my-3 text-sm text-gray-600">Hi! Pick a question for a quick answer.</p>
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
              Contact us →
            </button>
          </section>
        )}
      </aside>

      <dialog ref={dialog} aria-labelledby="support-title"
        className="m-auto w-[min(440px,92vw)] rounded-3xl bg-white p-6 text-gray-700 shadow-xl backdrop:bg-black/40">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="support-title" className="text-xl font-bold">{panel}</h2>
          <button aria-label="Close" className="cursor-pointer" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        {panel === "About us" && <p>Fixora helps you request home services and connect with a suitable provider in your area.</p>}
        {panel === "Privacy" && <p>This preview does not send chat questions or contact drafts to a server. Please use test details only.</p>}
        {panel === "Help" && questions.map(([q,a]) => (
          <details key={q} className="border-t border-gray-100 py-3">
            <summary className="cursor-pointer font-medium">{q}</summary>
            <p className="mt-2 text-sm">{a}</p>
          </details>
        ))}
        {panel === "Contact us" && (
          <div className="grid gap-3">
            <p className="text-sm">Preview only. Message delivery is not connected yet.</p>
            <label>Phone number<input type="tel" className="mt-1 w-full rounded-xl border border-gray-300 p-3" /></label>
            <label>Message<textarea rows={3} className="mt-1 w-full rounded-xl border border-gray-300 p-3" /></label>
            <button disabled className="rounded-xl bg-violet-100 p-3 text-violet-700">Send message</button>
          </div>
        )}
      </dialog>
    </>
  );
}
