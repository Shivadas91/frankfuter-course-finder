import { useState, useMemo, useEffect } from "react";
import { GraduationCap, Loader2, Search } from "lucide-react";
import Navbar from "../components/Navbar";
import FilterBar, { type Filters, type DynamicFilterOptions } from "../components/FilterBar";
import CourseCard from "../components/CourseCard";
import EligibilityDrawer from "../components/EligibilityDrawer";
import { staticCourses } from "../data/courses";
import type { Course } from "../data/courses";

const WHATSAPP_NUMBER = "917994465641";

const DEFAULT_FILTERS: Filters = {
  courseType: "",
  studyFormat: "",
  university: "",
  country: "",
};

const DEFAULT_OPTIONS: DynamicFilterOptions = {
  courseType: ["Bachelor", "Master"],
  studyFormat: ["Full Time", "Part Time"],
  university: [],
  country: ["Austria", "Germany"],
};

const DEFAULT_LABELS = {
  courseType: "Course Type",
  studyFormat: "Study Format",
  university: "University",
  country: "Country",
};

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [hasSearched, setHasSearched] = useState(false);
  const [shortlisted, setShortlisted] = useState<Set<number>>(new Set());
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [courses, setCourses] = useState<Course[]>(staticCourses);
  const [loading, setLoading] = useState(true);
  const [filterOptions, setFilterOptions] = useState<DynamicFilterOptions>(DEFAULT_OPTIONS);
  const [columnLabels, setColumnLabels] = useState<typeof DEFAULT_LABELS>(DEFAULT_LABELS);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch("/api/courses")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.courses && data.courses.length > 0) {
          setCourses(data.courses);
          if (data.filterOptions) setFilterOptions(data.filterOptions);
          if (data.columnLabels) setColumnLabels(data.columnLabels);
        }
      })
      .catch(() => {
        if (!cancelled) setCourses(staticCourses);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const handleFilterChange = (key: keyof Filters, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setHasSearched(true);
  };

  const handleSearch = () => setHasSearched(true);

  const handleReset = () => {
    setSearchQuery("");
    setFilters(DEFAULT_FILTERS);
    setHasSearched(false);
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    filters.courseType !== "" ||
    filters.studyFormat !== "" ||
    filters.university !== "" ||
    filters.country !== "";

  const handleShortlist = (id: number) => {
    setShortlisted((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCheckEligibility = (course: Course) => {
    setSelectedCourse(course);
    setDrawerOpen(true);
  };

  const filteredCourses = useMemo(() => {
    if (!hasSearched) return [];
    return courses.filter((course) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.university.toLowerCase().includes(q) ||
        course.city.toLowerCase().includes(q) ||
        course.tags.some((t) => t.toLowerCase().includes(q));

      const matchesCourseType =
        !filters.courseType ||
        course.courseType.toLowerCase().includes(filters.courseType.toLowerCase());
      const matchesStudyFormat =
        !filters.studyFormat ||
        course.studyFormat.toLowerCase().includes(filters.studyFormat.toLowerCase());
      const matchesUniversity =
        !filters.university ||
        course.university.toLowerCase() === filters.university.toLowerCase();
      const matchesCountry =
        !filters.country ||
        course.country.toLowerCase() === filters.country.toLowerCase();

      return matchesSearch && matchesCourseType && matchesStudyFormat && matchesUniversity && matchesCountry;
    });
  }, [searchQuery, filters, courses, hasSearched]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onReset={handleReset}
        hasActiveFilters={hasActiveFilters || hasSearched}
      />

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#003366] to-[#005599] text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight mb-2">
            Find your future in <span className="text-[#FF9900]">Germany & Austria.</span>
          </h1>
          <p className="text-white/70 text-sm sm:text-base max-w-xl">
            Discover programmes at top European universities — from AI to Business.
          </p>
        </div>
      </div>

      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        totalResults={hasSearched ? filteredCourses.length : null}
        filterOptions={filterOptions}
        columnLabels={columnLabels}
      />

      {/* Course Feed */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin text-[#003366]/30" />
            <p className="text-sm">Loading data…</p>
          </div>
        ) : !hasSearched ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full bg-[#003366]/5 flex items-center justify-center mx-auto mb-5">
              <Search className="w-9 h-9 text-[#003366]/25" />
            </div>
            <h3 className="font-semibold text-[#003366] text-lg mb-2">Discover Your Programme</h3>
            <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
              Select filters above or type a course name in the search bar, then click{" "}
              <span className="font-medium text-[#003366]">Search Courses</span> to explore matching programmes.
            </p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="font-semibold text-gray-600 mb-1">No programmes found</h3>
            <p className="text-sm text-gray-400 mb-4">Try adjusting your filters or clearing your search</p>
            <button
              onClick={handleReset}
              className="px-5 py-2 text-sm text-[#003366] border border-[#003366] rounded-full hover:bg-[#003366] hover:text-white transition-all"
            >
              Clear & Reset
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                shortlisted={shortlisted.has(course.id)}
                onShortlist={handleShortlist}
                onCheckEligibility={handleCheckEligibility}
              />
            ))}
          </div>
        )}

        {shortlisted.size > 0 && hasSearched && (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
            <span className="text-[#FF9900] font-bold text-lg">{shortlisted.size}</span>
            <p className="text-amber-800 text-sm">
              course{shortlisted.size > 1 ? "s" : ""} shortlisted. Our counsellors will prioritize these for you!
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img src="/logo.jpg" alt="Frankfuter Overseas" className="h-9 w-9 rounded-full object-cover" />
              <div>
                <p className="font-bold text-[#003366] text-sm">Frankfuter Overseas</p>
                <p className="text-xs text-gray-400">Made for Students in Kerala</p>
              </div>
            </div>
            <div className="flex items-center gap-5 text-sm text-gray-500">
              <a href="https://frankfuteroverseas.com/" target="_blank" rel="noopener noreferrer" className="hover:text-[#003366] transition-colors">About Us</a>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-green-600 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current text-green-500" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp
              </a>
              <a href="https://frankfuteroverseas.com/" target="_blank" rel="noopener noreferrer" className="hover:text-[#003366] transition-colors">Website</a>
            </div>
            <p className="text-xs text-gray-400">© 2025 Frankfuter Overseas. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <EligibilityDrawer
        course={selectedCourse}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
