import CalendarSnapshot from "../../Components/Admin/CalenderSnapshot";
import QuickActions from "../../Components/Admin/QuickActions.jsx";
import ChatbotCard from "../../Components/Admin/ChatbotCard.jsx";
import AuditFeed from "../../Components/Admin/AuditFeed.jsx";
import { FileText, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import AdminCalender from "./AdminCalender.jsx";

export default function AdminDashboard() {
  // const events = [
  //   {
  //     id: 1,
  //     title: "Math Exam",
  //     start: "2025-10-22T10:00:00",
  //     end: "2025-10-22T12:00:00",
  //     color: "bg-cyan-400",
  //   },
  //   {
  //     id: 2,
  //     title: "Robotics Workshop",
  //     start: "2025-10-23T09:30:00",
  //     end: "2025-10-23T11:00:00",
  //     color: "bg-blue-400",
  //   },
  //   {
  //     id: 3,
  //     title: "Advisory",
  //     start: "2025-10-23T13:00:00",
  //     end: "2025-10-23T14:00:00",
  //     color: "bg-indigo-400",
  //   },
  //   {
  //     id: 4,
  //     title: "Dept Meeting",
  //     start: "2025-10-24T10:00:00",
  //     end: "2025-10-24T11:30:00",
  //     color: "bg-teal-400",
  //   },
  // ];
  // const [schedules, setSchedules] = useState([]);

  // useEffect(() => {
  //   fetch("http://localhost:8080/api/calender")
  //     .then((res) => res.json())
  //     .then((data) => {
  //       console.log(data);
  //       setSchedules(
  //         data.map((s) => ({
  //           id: `${s.type}-${s.id}`,
  //           title: `[${s.type}] ${s.title}`,
  //           start: s.start_utc,
  //           end: s.end_utc,
  //           color: s.type === "exam" ? "bg-red-300" : "bg-green-300",
  //         }))
  //       );
  //     });
  // }, []);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8080/api/audit")
      .then((res) => res.json())
      .then((data) => {
        setItems(
          data.map((log) => ({
            id: log.id,
            title: log.title,
            type: log.type,
            time: log.time, // ISO timestamp
            actor: log.actor,
          }))
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="grid grid-cols-1 gap-2 lg:grid-cols-3">
      <div className="lg:col-span-2">
        {/* initialDate anchors the calendar to your events immediately */}
        <ChatbotCard />
      </div>

      <div>
        <QuickActions
          routes={{
            "create-event": "/admin/events/create",
            "create-exam": "/admin/exams/create",
            "add-venue": "/admin/venues/new",
            "add-students": "/admin/students/invite",
          }}
        />
      </div>

      <div className="lg:col-span-2">
        <AdminCalender />
      </div>

      <div>
        // Light theme page:
        {/* <AuditFeed
          items={[
            {
              id: 1,
              title: 'Created event "Robotic Workshop"',
              type: "create",
              time: "2025-10-24T08:00:00Z",
              link: { href: "#", label: "Robotic Workshop" },
              actor: "Admin",
            },
            {
              id: 2,
              title: 'Exam "Midterm Physical II" was scheduled.',
              type: "schedule",
              ago: "2 hours ago",
            },
          ]}
          loading={false}
          hasMore={true}
          onLoadMore={() => console.log("load more…")}
        /> */}
        <AuditFeed items={items} loading={loading} />
      </div>
    </div>
  );
}
