import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import PublicLayout from "./Layout/PublicLayout";
import AdminLayout from "./Layout/AdminLayout";
import StudentLayout from "./Layout/StudentLayout";

import Home from "./Screens/Public/Home";
import AdminDashboard from "./Screens/Admin/AdminDashboard";
import AdminCalender from "./Screens/Admin/AdminCalender";
import VenuesScreen from "./Screens/Admin/VenuesScreen";
import EventsScreen from "./Screens/Admin/EventsScreen";
import ExamsScreen from "./Screens/Admin/ExamScreen";
import StudentsScreen from "./Screens/Admin/StudentsScreen";
import SettingsScreen from "./Screens/Admin/SettingsScreen";
import AddVenueScreen from "./Screens/Admin/AddVenueScreen";
import AddEventScreen from "./Screens/Admin/AddEventScreen";
import AddExamScreen from "./Screens/Admin/AddExamScreen";
import AddStudentScreen from "./Screens/Admin/AddStudentScreen";
import StudentHome from "./Screens/Students/StudentHome";
import ExamSeatingScreen from "./Screens/Admin/ExamSeatingScreen";
import NotFound from "./Screens/NotFound";

import AdminLogin from "./Screens/Auth/AdminLogin";
import StudentLogin from "./Screens/Auth/StudentLogin";
import ProtectedRoute from "./Components/Auth/ProtectedRoute";
import EditEventScreen from "./Screens/Admin/EditEventScreen";
import EditExamScreen from "./Screens/Admin/EditExamScreen";

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [{ path: "/", element: <Home /> }],
  },
  { path: "/admin/login", element: <AdminLogin /> },
  { path: "/students/login", element: <StudentLogin /> },

  {
    path: "/admin",
    element: (
      <ProtectedRoute requiredRole="admin">
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "adminCalender", element: <AdminCalender /> },
      { path: "venues", element: <VenuesScreen /> },
      { path: "events", element: <EventsScreen /> },
      { path: "exams", element: <ExamsScreen /> },
      { path: "students", element: <StudentsScreen /> },
      { path: "settings", element: <SettingsScreen /> },
      { path: "seating", element: <ExamSeatingScreen /> },
      { path: "venues/new", element: <AddVenueScreen /> },
      { path: "events/create", element: <AddEventScreen /> },
      { path: "exams/create", element: <AddExamScreen /> },
      { path: "students/invite", element: <AddStudentScreen /> },
      { path: "events/edit/:id", element: <EditEventScreen /> },
      { path: "exams/edit/:examId", element: <EditExamScreen /> },
    ],
  },
  {
    path: "/students",
    element: (
      <ProtectedRoute requiredRole="student">
        <StudentLayout />
      </ProtectedRoute>
    ),
    children: [{ index: true, element: <StudentHome /> }],
  },
  { path: "*", element: <NotFound /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
