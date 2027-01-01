import { House, Search, Languages, UserRound } from "lucide-react";

export default function Navbar() {
  return (
    <header className="bg-white border-b border-gray-200">
      <nav className="max-w-7xl mx-auto flex flex-wrap items-center justify-between px-6 py-5 gap-5">

        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="bg-[#6540dd] rounded-xl p-2">
            <House size={26} color="white" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Fixora
          </h1>
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-3 border border-gray-300 rounded-xl px-4 py-3 bg-gray-50 w-full md:flex-1 max-w-xl order-last md:order-none focus-within:border-purple-500">

          <Search size={22} className="text-gray-500" />

          <input
            type="search"
            placeholder="Search for a service"
            aria-label="Search for a service"
            className="w-full bg-transparent outline-none"
          />

        </div>

        {/* Language and Staff Login */}
        <div className="flex items-center gap-5">

          <button className="flex items-center gap-2 text-purple-700 font-medium cursor-pointer">
            <Languages size={20} />
            हिंदी
          </button>

          <button className="flex items-center gap-2 border border-gray-300 rounded-xl px-4 py-3 font-medium hover:bg-purple-50 transition cursor-pointer">
            <UserRound size={20} />
            Staff Login
          </button>

        </div>

      </nav>
    </header>
  );
}