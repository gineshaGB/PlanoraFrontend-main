// src/Components/Admin/QuickActions.jsx
import { Plus, GraduationCap, MapPin, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

const DEFAULT_ROUTES = {
  "create-event": "/admin/events/new",
  "create-exam": "/admin/exams/new",
  "add-venue": "/admin/venues/new",
  "add-students": "/admin/students/new",
};

export default function QuickActions({ onAction, routes = DEFAULT_ROUTES }) {
  const navigate = useNavigate();
  const btn =
    "w-full rounded-xl text-left px-4 py-3 text-sm font-medium text-white shadow-sm hover:opacity-95 active:opacity-90";

  const go = (key) => {
    onAction?.(key); // optional: keep your console/log side-effects
    const to = routes[key];
    if (to) navigate(to); // navigate using react-router
  };

  return (
    <div className="rounded-2xl border border-border-blue bg-white/[0.04] p-4 md:p-5">
      <h3 className="mb-4 text-lg font-semibold text-dark-blue">
        Quick Actions
      </h3>

      <div className="space-y-3">
        <button
          onClick={() => go("create-event")}
          className={`${btn} bg-gradient-to-r from-sky-400 to-blue-600`}
        >
          <span className="inline-flex items-center gap-2">
            <Plus size={16} /> Create Event
          </span>
        </button>

        <button
          onClick={() => go("create-exam")}
          className={`${btn} bg-gradient-to-r from-emerald-400 to-teal-600`}
        >
          <span className="inline-flex items-center gap-2">
            <GraduationCap size={16} /> Create Exam
          </span>
        </button>

        <button
          onClick={() => go("add-venue")}
          className={`${btn} bg-gradient-to-r from-violet-400 to-fuchsia-600`}
        >
          <span className="inline-flex items-center gap-2">
            <MapPin size={16} /> Add Venue
          </span>
        </button>

        <button
          onClick={() => go("add-students")}
          className={`${btn} bg-gradient-to-r from-pink-400 to-rose-600`}
        >
          <span className="inline-flex items-center gap-2">
            <FileText size={16} /> Add Students
          </span>
        </button>
      </div>
    </div>
  );
}
