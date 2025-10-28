/* eslint-disable no-unused-vars */
// src/layouts/AdminLayout.jsx
import { NavLink, Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  MapPin,
  Settings,
  FileText,
  GraduationCap,
  Users,
  BotMessageSquare,
  // Home,
  User,
  Calendar,
  CircleStar,
  Table,
} from "lucide-react";

/** One reusable sidebar button */

function SideItem({ to, label, Icon }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        [
          "relative h-12 w-12 rounded-2xl transition-colors",
          "grid place-items-center leading-none select-none",
          isActive
            ? "bg-white/20 text-white"
            : "text-white/70 hover:text-white hover:bg-white/10",
        ].join(" ")
      }
      title={label}
    >
      {({ isActive }) => (
        <>
          {/* left active bar (doesn't shift layout) */}
          {isActive && (
            <span className="pointer-events-none absolute left-0 top-1/2 h-8 w-[3px] -translate-y-1/2 rounded-r-full bg-white" />
          )}
          {/* icon */}
          <Icon size={22} className="block" />
        </>
      )}
    </NavLink>
  );
}

export default function AdminLayout() {
  return (
    <div className="min-h-screen text-white grid grid-cols-[80px_1fr]">
      {/* Sidebar */}
      <aside className="bg-secondary backdrop-blur border-r border-white/10 p-3 flex flex-col items-center gap-3">
        {/* Brand icon */}
        <Link
          to="/"
          className="grid place-items-center h-12 w-12 rounded-full bg-primary  transition-colors"
          title="Back to public site"
        >
          <BotMessageSquare size={22} className="text-secondary" />
        </Link>

        <div className="h-px w-10 bg-white/20 my-1" />

        {/* Main nav – the active one will show a white bar + filled chip */}
        <nav className="flex flex-col items-center gap-3">
          <div className="active">
            {" "}
            {/* mark Dashboard active style via NavLink state */}
            <SideItem to="/admin" label="Dashboard" Icon={LayoutDashboard} />
          </div>
          <SideItem
            to="/admin/adminCalender"
            label="Calender"
            Icon={Calendar}
          />

          <SideItem to="/admin/venues" label="Settings" Icon={MapPin} />

          <SideItem to="/admin/events" label="Events" Icon={CircleStar} />
          <SideItem to="/admin/exams" label="Exams" Icon={FileText} />
          <SideItem
            to="/admin/students"
            label="Students"
            Icon={GraduationCap}
          />
          <SideItem to="/admin/seating" label="Seating" Icon={Table} />
        </nav>

        <div className="mt-auto h-px w-10 bg-white/20 mb-2" />

        {/* Settings at bottom */}
        <NavLink
          to="/admin/settings"
          className="grid place-items-center h-12 w-12 rounded-2xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          title="Settings"
        >
          <Settings size={22} />
        </NavLink>
      </aside>

      {/* Content area */}
      <main className="bg-primary min-h-screen p-6">
        {/* Top bar (search + user chip like your design) */}
        <div className="mb-6 grid grid-cols-[1fr_auto] items-center gap-4">
          <input
            placeholder="Search of events, venues, exams…"
            className="h-11 rounded-2xl bg-light-blue outline-none px-4 placeholder-blue-gray border border-border-blue text-dark-blue"
          />
          <div className="flex items-center gap-3 bg-primary/5  rounded-2xl px-3 py-1.5">
            <img
              src="https://i.pravatar.cc/40?img=12"
              alt="Admin"
              className="h-8 w-8 rounded-full border-border-blue border-2"
            />
            <div className="leading-tight">
              <div className="text-sm text-dark-blue font-bold ">Admin</div>
              <div className="text-xs text-blue-gray">admin@university.com</div>
            </div>
          </div>
        </div>

        {/* Routed page content */}
        <Outlet />
      </main>
    </div>
  );
}
