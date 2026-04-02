import { Container } from "react-bootstrap";
import { Navigate, Route, Routes } from "react-router-dom";
import AppNavbar from "./components/AppNavbar.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import CourseDetail from "./pages/CourseDetail.jsx";
import Home from "./pages/Home.jsx";
import InstructorDashboard from "./pages/InstructorDashboard.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";

function RoleRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <Container className="py-5 text-center text-muted">Loading…</Container>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: role }} />;
  }
  if (user.role !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <>
      <AppNavbar />
      <Container className="pb-5">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/instructor"
            element={
              <RoleRoute role="instructor">
                <InstructorDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/student"
            element={
              <RoleRoute role="student">
                <StudentDashboard />
              </RoleRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
    </>
  );
}
