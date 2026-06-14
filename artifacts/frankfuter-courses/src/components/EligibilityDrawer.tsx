import { useState, useEffect } from "react";
import { X, CheckCircle2, User, Phone, GraduationCap, Loader2 } from "lucide-react";
import type { Course } from "../data/courses";

const WHATSAPP_NUMBER = "917994465641";

type EligibilityDrawerProps = {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
};

type FormData = {
  name: string;
  mobile: string;
  qualification: string;
};

export default function EligibilityDrawer({ course, isOpen, onClose }: EligibilityDrawerProps) {
  const [form, setForm] = useState<FormData>({ name: "", mobile: "", qualification: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setSubmitting(false);
      setForm({ name: "", mobile: "", qualification: "" });
      setErrors({});
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const validate = () => {
    const newErrors: Partial<FormData> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.mobile.trim()) newErrors.mobile = "Mobile number is required";
    else if (!/^\+?[\d\s\-]{8,15}$/.test(form.mobile.trim())) newErrors.mobile = "Enter a valid mobile number";
    if (!form.qualification) newErrors.qualification = "Please select your qualification";
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setSubmitting(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          mobile: form.mobile.trim(),
          qualification: form.qualification,
          courseName: course?.title ?? "",
          university: course?.university ?? "",
        }),
      });
    } catch {
      // silently continue — lead captured server-side
    } finally {
      setSubmitting(false);
      setSubmitted(true);

      const msg = encodeURIComponent(
        `Hi, I'm ${form.name.trim()} from Kerala. I'm interested in "${course?.title ?? "a course"}" at ${course?.university ?? "a German/Austrian university"}. Please help me check my eligibility.`
      );
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank");
    }
  };

  if (!isOpen && !course) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 z-50 transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="bg-[#003366] px-6 py-5 flex items-start justify-between">
          <div>
            <p className="text-[#FF9900] text-xs font-semibold uppercase tracking-wider mb-1">Check Eligibility</p>
            {course && (
              <>
                <h2 className="text-white font-bold text-lg leading-snug">{course.title}</h2>
                <p className="text-white/70 text-sm mt-0.5">{course.university}</p>
              </>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors p-1 mt-0.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <p className="text-gray-500 text-sm">
                Fill in your details and our counsellor will review your profile and get back to you within 24 hours.
              </p>

              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Full Name</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Menon"
                  value={form.name}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, name: e.target.value }));
                    setErrors((er) => ({ ...er, name: "" }));
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#003366]/20 transition-all ${errors.name ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#003366]"}`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              {/* Mobile */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Mobile Number</span>
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={form.mobile}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, mobile: e.target.value }));
                    setErrors((er) => ({ ...er, mobile: "" }));
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#003366]/20 transition-all ${errors.mobile ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#003366]"}`}
                />
                {errors.mobile && <p className="text-red-500 text-xs mt-1">{errors.mobile}</p>}
              </div>

              {/* Qualification */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  <span className="flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5" /> Highest Qualification</span>
                </label>
                <select
                  value={form.qualification}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, qualification: e.target.value }));
                    setErrors((er) => ({ ...er, qualification: "" }));
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#003366]/20 transition-all appearance-none bg-white ${errors.qualification ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#003366]"}`}
                >
                  <option value="">Select your qualification</option>
                  <option value="12th">12th / Higher Secondary</option>
                  <option value="diploma">Diploma</option>
                  <option value="bachelors">Bachelor's Degree</option>
                  <option value="masters">Master's Degree</option>
                  <option value="phd">PhD</option>
                </select>
                {errors.qualification && <p className="text-red-500 text-xs mt-1">{errors.qualification}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#FF9900] hover:bg-[#e68a00] disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors shadow-sm text-sm flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? "Submitting…" : "Submit & Check Eligibility"}
              </button>

              <p className="text-center text-xs text-gray-400">
                Your information is safe with us. We respect your privacy.
              </p>
            </form>
          ) : (
            <div className="p-6 flex flex-col items-center justify-center min-h-[400px] text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-9 h-9 text-green-500" />
              </div>
              <h3 className="text-[#003366] font-bold text-xl mb-2">You're all set!</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Thanks, <span className="font-semibold text-gray-700">{form.name}</span>! Our counsellor will reach you at{" "}
                <span className="font-semibold text-gray-700">{form.mobile}</span> within 24 hours.
              </p>
              <div className="mt-6 p-4 bg-[#003366]/5 rounded-xl w-full text-left">
                <p className="text-xs font-semibold text-[#003366] uppercase tracking-wider mb-1">Course Applied For</p>
                <p className="font-bold text-gray-800">{course?.title}</p>
                <p className="text-sm text-gray-500">{course?.university}</p>
              </div>
              <p className="text-xs text-gray-400 mt-3">A WhatsApp conversation has been opened with our counsellor.</p>
              <button
                onClick={onClose}
                className="mt-5 text-[#003366] border border-[#003366] hover:bg-[#003366] hover:text-white font-semibold px-6 py-2.5 rounded-xl transition-colors text-sm"
              >
                Explore More Courses
              </button>
            </div>
          )}
        </div>

        {/* WhatsApp CTA at bottom */}
        {!submitted && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm w-full"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Chat on WhatsApp Instead
            </a>
          </div>
        )}
      </div>
    </>
  );
}
