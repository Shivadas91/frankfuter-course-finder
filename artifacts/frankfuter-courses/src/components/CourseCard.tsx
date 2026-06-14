import { Star } from "lucide-react";
import type { Course } from "../data/courses";

type CourseCardProps = {
  course: Course;
  shortlisted: boolean;
  onShortlist: (id: number) => void;
  onCheckEligibility: (course: Course) => void;
};

const countryFlag: Record<string, string> = {
  Germany: "🇩🇪",
  Austria: "🇦🇹",
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 3);
}

export default function CourseCard({ course, shortlisted, onShortlist, onCheckEligibility }: CourseCardProps) {
  const initials = course.universityShort || getInitials(course.university);
  const flag = countryFlag[course.country] ?? "";

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 px-5 py-4 flex items-center gap-4">
      {/* University initials badge */}
      <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[#003366] to-[#005599] flex items-center justify-center shadow-sm">
        <span className="text-white font-bold text-sm">{initials}</span>
      </div>

      {/* Title + University */}
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-[#003366] text-sm sm:text-base leading-snug truncate">
          {course.title}
        </h3>
        <p className="text-gray-500 text-xs sm:text-sm mt-0.5 truncate">
          {flag && <span className="mr-1">{flag}</span>}
          {course.university}
        </p>
      </div>

      {/* Shortlist */}
      <button
        onClick={() => onShortlist(course.id)}
        className={`shrink-0 p-1.5 rounded-full transition-colors ${
          shortlisted
            ? "text-[#FF9900] bg-amber-50"
            : "text-gray-300 hover:text-[#FF9900] hover:bg-amber-50"
        }`}
        title={shortlisted ? "Remove from shortlist" : "Add to shortlist"}
      >
        <Star className="w-4 h-4" fill={shortlisted ? "#FF9900" : "none"} />
      </button>

      {/* CTA */}
      <button
        onClick={() => onCheckEligibility(course)}
        className="shrink-0 bg-[#FF9900] hover:bg-[#e68a00] text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm hover:shadow-md whitespace-nowrap"
      >
        Check Eligibility
      </button>
    </div>
  );
}
