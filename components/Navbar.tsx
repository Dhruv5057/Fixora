import { House, Languages, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type Props = {
  hi: boolean;
  toggle: () => void;
  query: string;
  change: (value: string) => void;
  matches: string[];
  choose: (name: string) => void;
};

export default function Navbar({
  hi,
  toggle,
  query,
  change,
  matches,
  choose,
}: Props) {
  const [show, setShow] = useState(false);
  const [index, setIndex] = useState(0);
  const expanded = show && !!query.trim();
  const placeholder = hi ? "सेवा खोजें" : "Search for a service";
  function select(name: string) {
    change("");
    choose(name);
    setShow(false);
    setIndex(0);
  }
  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 md:gap-5 md:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-3xl"
        >
          <span className="rounded-xl bg-[#6540dd] p-2 text-white">
            <House size={25} />
          </span>
          Fixora
        </Link>
        <div
          className="relative order-last flex w-full items-center gap-3 rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 focus-within:border-purple-500 md:order-0 md:max-w-xl md:flex-1"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setShow(false);
          }}
        >
          <Search size={22} className="shrink-0 text-gray-500" />
          <input
            type="search"
            role="combobox"
            aria-label={placeholder}
            placeholder={placeholder}
            autoComplete="off"
            aria-expanded={expanded}
            aria-controls="results"
            aria-autocomplete="list"
            aria-activedescendant={
              expanded && matches[index] ? "result-" + index : undefined
            }
            value={query}
            className="min-w-0 flex-1 bg-transparent outline-none"
            onFocus={() => setShow(true)}
            onChange={(e) => {
              change(e.target.value);
              setShow(true);
              setIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                setShow(false);
              }
              if (!expanded || !matches.length) return;
              if (e.key === "Enter") {
                e.preventDefault();
                select(matches[index]);
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setIndex(
                  (index + (e.key === "ArrowDown" ? 1 : -1) + matches.length) %
                    matches.length,
                );
              }
            }}
          />
          <div
            hidden={!expanded}
            role="listbox"
            id="results"
            aria-label={placeholder}
            className="absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-auto rounded-xl bg-white p-2 shadow-xl"
          >
            {matches.map((name, i) => (
              <button
                key={name}
                role="option"
                tabIndex={-1}
                id={"result-" + i}
                aria-selected={index === i}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(name)}
                className="block w-full cursor-pointer rounded-lg p-3 text-left hover:bg-violet-50 aria-selected:bg-violet-100"
              >
                {name}
              </button>
            ))}
            {!matches.length && (
              <div className="p-3">
                {hi ? "कोई सेवा नहीं मिली।" : "No matching services."}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            onClick={toggle}
            className="flex cursor-pointer items-center gap-2 font-medium text-purple-700"
          >
            <Languages className="hidden sm:block" size={20} />
            {hi ? "English" : "हिंदी"}
          </button>
          <Link
            href="/login"
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-300 px-2 py-3 text-sm font-medium hover:bg-purple-50 sm:px-4 sm:text-base"
          >
            <UserRound size={20} className="hidden sm:block" />
            {hi ? "स्टाफ़ लॉगिन" : "Staff Login"}
          </Link>
        </div>
      </nav>
    </header>
  );
}
