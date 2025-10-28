import { Outlet, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useEffect, useState } from "react"; // Corrected imports

type Props = { studentName?: string };

/* ---------- centralized logout ---------- */
function useLogout(onLogout?: () => void) {
  const navigate = useNavigate();

  return async function logout(allDevices = false) {
    try {
      // 🧾 Optional backend logout (if your backend supports it)
      if (allDevices) {
        await fetch("http://localhost:8080/api/auth/logout-all", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Assuming "token" holds the access token for the API call
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
      }
    } catch (err) {
      // Log the API failure, but the user is still logged out locally.
      console.error(
        "Logout API call failed, proceeding with local cleanup:",
        err
      );
    } finally {
      // 🧹 Clear local session (This is the critical part, always execute)
      ["token", "user", "auth_token", "refresh_token", "session"].forEach((k) =>
        localStorage.removeItem(k)
      );
      sessionStorage.clear();

      if (onLogout) onLogout();

      // Redirect the user to the login page
      navigate("/admin/login", { replace: true });
    }
  };
}

export default function StudentLayout({ studentName }: Props) {
  // Pass onLogout function here if needed, otherwise leave blank
  const logout = useLogout();

  const [user, setUser] = useState({} as any);
  useEffect(() => {
    // Note: In a real app, this should be an authentication context check.
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    console.log(user);

    // Check if user is authenticated and has the correct role
    if (!user || user.role !== "student") {
      // Use window.location.href for a full page redirect outside of routing components
      window.location.href = "/login";
    }
    setUser(user);
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Top header (full width) */}
      <header className="w-full border-b border-border-blue shadow-sm">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
          {/* Logo + search (left) */}
          <div className="flex w-full items-center gap-3 md:w-[58%]">
            <div
              aria-label="Logo"
              className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-emerald-400 text-white shadow-lg"
            >
              <span className="sr-only">Planora</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 9h.008v.008H12V9Z"
                />
              </svg>
            </div>

            <div className="relative flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 opacity-60 text-blue-gray"
              />
              <input
                placeholder="Search of events, venues, exams…."
                className="w-full rounded-2xl border border-border-blue bg-gray-50 px-10 py-2.5 text-sm text-dark-blue outline-none placeholder:text-blue-gray/70 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/30 transition duration-150"
              />
            </div>
          </div>

          {/* Welcome and Logout (right side, stacked on mobile) */}
          <div className="flex w-full md:w-auto items-center justify-between md:justify-end gap-4">
            {/* Welcome message */}
            <div className="text-left md:text-right">
              <div className="text-xs text-blue-gray">Welcome</div>
              <div className="text-base font-semibold text-dark-blue">
                {user.full_name || studentName || "Student"}
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={() => logout()}
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition duration-150 hover:bg-red-100 hover:text-red-700 active:ring-2 active:ring-red-500/50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Routed page content */}
      <main className="mx-auto w-full max-w-[1400px] px-5 py-6">
        <Outlet />
      </main>
    </div>
  );
}
