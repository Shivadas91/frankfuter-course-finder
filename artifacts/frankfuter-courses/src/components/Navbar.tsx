import { Search, X, RotateCcw } from "lucide-react";

type NavbarProps = {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
};

export default function Navbar({ searchQuery, onSearchChange, onReset, hasActiveFilters }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 h-16">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 shrink-0">
            <img
              src="/logo.jpg"
              alt="Frankfuter Overseas"
              className="h-10 w-10 rounded-full object-cover"
            />
            <div className="hidden sm:block">
              <span className="font-bold text-[#003366] text-base leading-tight block">
                Frankfuter Overseas
              </span>
            </div>
          </a>

          {/* Search bar */}
          <div className="flex-1 max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="search"
                placeholder="Search courses, universities..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#003366]/20 focus:border-[#003366] transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Reset Filters button */}
          <button
            onClick={onReset}
            disabled={!hasActiveFilters}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all shrink-0 ${
              hasActiveFilters
                ? "border-[#003366] text-[#003366] hover:bg-[#003366] hover:text-white"
                : "border-gray-200 text-gray-300 cursor-not-allowed"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}
