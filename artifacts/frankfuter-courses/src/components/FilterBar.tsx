import { Search } from "lucide-react";

export type Filters = {
  courseType: string;
  studyFormat: string;
  university: string;
  country: string;
};

export type DynamicFilterOptions = {
  courseType: string[];
  studyFormat: string[];
  university: string[];
  country: string[];
};

type FilterBarProps = {
  filters: Filters;
  onFilterChange: (key: keyof Filters, value: string) => void;
  onSearch: () => void;
  totalResults: number | null;
  filterOptions: DynamicFilterOptions;
  columnLabels?: Partial<Record<keyof Filters, string>>;
};

const DEFAULT_LABELS: Record<keyof Filters, string> = {
  courseType: "Course Type",
  studyFormat: "Study Format",
  university: "University",
  country: "Country",
};

export default function FilterBar({
  filters,
  onFilterChange,
  onSearch,
  totalResults,
  filterOptions,
  columnLabels,
}: FilterBarProps) {
  const label = (key: keyof Filters) =>
    columnLabels?.[key] || DEFAULT_LABELS[key];

  return (
    <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 py-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
            Filters:
          </span>

          {(Object.keys(DEFAULT_LABELS) as Array<keyof Filters>).map((key) => (
            <div key={key} className="relative">
              <select
                value={filters[key]}
                onChange={(e) => onFilterChange(key, e.target.value)}
                className={`
                  appearance-none pl-3 pr-8 py-1.5 rounded-full text-sm font-medium border cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#003366]/20
                  ${filters[key]
                    ? "border-[#003366] bg-[#003366] text-white"
                    : "border-gray-200 bg-gray-50 text-gray-700 hover:border-[#003366]/40"
                  }
                `}
              >
                <option value="">{label(key)}</option>
                {(filterOptions[key] ?? []).map((val) => (
                  <option key={val} value={val}>{val}</option>
                ))}
              </select>
              <span className={`absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-xs ${filters[key] ? "text-white" : "text-gray-400"}`}>
                ▾
              </span>
            </div>
          ))}

          <button
            onClick={onSearch}
            className="flex items-center gap-1.5 bg-[#003366] hover:bg-[#002244] text-white text-sm font-semibold px-4 py-1.5 rounded-full transition-colors shadow-sm ml-1"
          >
            <Search className="w-3.5 h-3.5" />
            Search Courses
          </button>

          {totalResults !== null && (
            <div className="ml-auto">
              <span className="text-sm text-gray-500">
                <span className="font-semibold text-[#003366]">{totalResults}</span> courses found
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
