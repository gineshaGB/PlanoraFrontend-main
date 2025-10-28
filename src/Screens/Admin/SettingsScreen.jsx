/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  User,
  Shield,
  Bell,
  Palette,
  Trash2,
  CheckCircle2,
} from "lucide-react";

/* ---------- theme ---------- */
const t = {
  card: "bg-primary border-border-blue",
  title: "text-dark-blue",
  subtle: "text-blue-gray",
  field: "bg-light-blue border-border-blue",
  fieldHover: "hover:bg-slate-100",
};

/* ---------- centralized logout ---------- */
function useLogout(onLogout) {
  const navigate = useNavigate();

  return async function logout(allDevices = false) {
    try {
      // 🧾 Optional backend logout (if your backend supports it)
      if (allDevices) {
        await fetch("http://localhost:8080/api/auth/logout-all", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
      }

      // 🧹 Clear session
      ["token", "user", "auth_token", "refresh_token", "session"].forEach((k) =>
        localStorage.removeItem(k)
      );
      sessionStorage.clear();

      if (onLogout) onLogout();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      navigate("/admin/login", { replace: true });
    }
  };
}

/* ---------- main screen ---------- */
export default function SettingsScreen({ onLogout }) {
  const logout = useLogout(onLogout);

  const [user, setUser] = useState(null);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyPush, setNotifyPush] = useState(false);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleSaveProfile = () => alert("Profile updated (not yet connected)");
  const handlePasswordUpdate = async () => {
    const current = prompt("Enter current password:");
    const next = prompt("Enter new password:");
    if (!next) return;

    try {
      const res = await fetch(
        "http://localhost:8080/api/auth/change-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ current, next }),
        }
      );
      if (!res.ok) throw new Error("Failed");
      alert("Password updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update password.");
    }
  };

  if (!user)
    return <div className="p-10 text-blue-gray">Loading user data...</div>;

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-dark-blue">Settings</h2>

      {/* Profile */}
      <div className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-light-blue">
            <User />
          </div>
          <div>
            <div className="text-sm font-semibold text-dark-blue">
              {user.full_name || "Unknown User"}
            </div>
            <div className={`text-xs ${t.subtle}`}>{user.email}</div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <LabeledField label="Full name">
            <input
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${t.field}`}
              defaultValue={user.full_name}
            />
          </LabeledField>
          <LabeledField label="Email">
            <input
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${t.field}`}
              defaultValue={user.email}
              disabled
            />
          </LabeledField>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            className="rounded-xl bg-dark-blue px-3 py-2 text-sm font-medium text-white hover:opacity-95"
            onClick={handleSaveProfile}
          >
            Save changes
          </button>
          <button
            className={`rounded-xl border px-3 py-2 text-sm ${t.field} ${t.fieldHover}`}
            onClick={() => window.location.reload()}
          >
            Reset
          </button>
        </div>
      </div>

      {/* Security */}
      <div className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="mb-3 flex items-center gap-2">
          <Shield className="text-blue-gray" size={18} />
          <h3 className={`text-base font-semibold ${t.title}`}>Security</h3>
        </div>

        <div className="mt-4">
          <button
            className="rounded-xl bg-dark-blue px-3 py-2 text-sm font-medium text-white hover:opacity-95"
            onClick={handlePasswordUpdate}
          >
            Update password
          </button>
        </div>
      </div>

      {/* Preferences */}
      <div className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="mb-3 flex items-center gap-2">
          <Palette className="text-blue-gray" size={18} />
          <h3 className={`text-base font-semibold ${t.title}`}>Preferences</h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Toggle
            icon={<Bell size={16} />}
            label="Email notifications"
            checked={notifyEmail}
            onChange={setNotifyEmail}
            hint="Get summaries and important alerts via email."
          />
          <Toggle
            icon={<Bell size={16} />}
            label="Push notifications"
            checked={notifyPush}
            onChange={setNotifyPush}
            hint="Receive instant browser alerts."
          />
          <LabeledField label="Theme">
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${t.field}`}
            >
              <option value="light">Light</option>
              <option value="system">System</option>
              <option value="dark">Dark</option>
            </select>
          </LabeledField>
        </div>

        <div className="mt-4">
          <button
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            onClick={() => alert("Preferences saved")}
          >
            <CheckCircle2 size={16} /> Save preferences
          </button>
        </div>
      </div>

      {/* Danger zone — LOG OUT */}
      <div className={`rounded-2xl border p-5 ${t.card}`}>
        <div className="mb-3 flex items-center gap-2">
          <Trash2 className="text-blue-gray" size={18} />
          <h3 className={`text-base font-semibold ${t.title}`}>Danger zone</h3>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <DangerRow
            title="Log out"
            description="Sign out of this device. You will need to log in again."
          >
            <button
              onClick={() => confirm("Log out now?") && logout(false)}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <LogOut size={16} /> Log out
            </button>
          </DangerRow>

          <DangerRow
            title="Log out of all devices"
            description="Revoke all active sessions across devices."
          >
            <button
              onClick={() =>
                confirm("Log out from ALL devices?") && logout(true)
              }
              className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-700"
            >
              <LogOut size={16} /> Log out everywhere
            </button>
          </DangerRow>
        </div>
      </div>
    </div>
  );
}

/* ---------- small components ---------- */
function LabeledField({ label, children }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-medium text-blue-gray">{label}</div>
      {children}
    </label>
  );
}

function Toggle({ icon, label, hint, checked, onChange }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border-blue bg-white p-3">
      <div className="mt-1 grid h-8 w-8 place-items-center rounded-lg bg-light-blue text-blue-gray">
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-dark-blue">{label}</div>
        {hint && <div className="text-xs text-blue-gray">{hint}</div>}
      </div>
      <label className="relative inline-flex cursor-pointer items-center">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
        />
        <div className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-violet-600" />
        <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
      </label>
    </div>
  );
}

function DangerRow({ title, description, children }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-white p-4">
      <div>
        <div className="text-sm font-semibold text-dark-blue">{title}</div>
        <div className="text-xs text-blue-gray">{description}</div>
      </div>
      {children}
    </div>
  );
}
