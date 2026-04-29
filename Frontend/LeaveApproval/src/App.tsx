import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import ApplyLeave from "./pages/ApplyLeave";
import Approvals from "./pages/Approvals";

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <aside
          style={{
            width: "220px",
            background: "#1e293b",
            color: "white",
            padding: "20px",
          }}
        >
          <h2>Leave App</h2>
          <nav style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <Link to="/" style={{ color: "white" }}>Dashboard</Link>
            <Link to="/employees" style={{ color: "white" }}>Employees</Link>
            <Link to="/apply" style={{ color: "white" }}>Apply Leave</Link>
            <Link to="/approvals" style={{ color: "white" }}>Approvals</Link>
          </nav>
        </aside>

        <main style={{ flex: 1, padding: "20px" }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/apply" element={<ApplyLeave />} />
            <Route path="/approvals" element={<Approvals />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}