import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FilePlus,
  CheckSquare,
  Menu,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import ApplyLeave from "./pages/ApplyLeave";
import Approvals from "./pages/Approvals";
import { ToastProvider } from "./components/Toast";
import { clsx } from "clsx";

export default function App() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);
  const toggleMobileSidebar = () => setIsMobileOpen(!isMobileOpen);

  const navItems = [
    { to: "/", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { to: "/employees", icon: <Users size={20} />, label: "Employees" },
    { to: "/apply", icon: <FilePlus size={20} />, label: "Apply Leave" },
    { to: "/approvals", icon: <CheckSquare size={20} />, label: "Approvals" },
  ];

  return (
    <ToastProvider>
      <BrowserRouter>
        <div className="app-container">
          {/* Mobile Overlay */}
          {isMobileOpen && (
            <div
              className="modal-overlay"
              style={{ zIndex: 40 }}
              onClick={toggleMobileSidebar}
            />
          )}

          {/* Sidebar */}
          <aside className={clsx(
            "sidebar",
            isCollapsed && "sidebar-collapsed",
            isMobileOpen && "sidebar-mobile-open"
          )}>
            <div className="sidebar-header">
              {!isCollapsed && (
                <div className="brand">
                  <div style={{ background: 'var(--primary)', padding: '5px', borderRadius: '8px' }}>
                    <CheckSquare size={24} color="white" />
                  </div>
                  <span>LeaveFlow</span>
                </div>
              )}
              {isCollapsed && (
                <div style={{ background: 'var(--primary)', padding: '5px', borderRadius: '8px', margin: '0 auto' }}>
                  <CheckSquare size={24} color="white" />
                </div>
              )}
              <button
                className="modal-close-btn no-print"
                onClick={toggleSidebar}
                style={{ marginLeft: isCollapsed ? '0' : 'auto', color: 'white' }}
              >
                {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
              </button>
            </div>

            <nav className="sidebar-nav">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => clsx("nav-link", isActive && "active")}
                  title={isCollapsed ? item.label : ""}
                  onClick={() => setIsMobileOpen(false)}
                >
                  {item.icon}
                  {!isCollapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
            </nav>

            <div className="sidebar-footer">
              {!isCollapsed && (
                <p style={{ fontSize: '0.75rem', opacity: 0.5, textAlign: 'center' }}>
                  © 2025 HR Management
                </p>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="main-content">
            <header className="no-print mobile-header" style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center' }}>
              <button
                className="btn btn-outline mobile-menu-btn"
                onClick={toggleMobileSidebar}
              >
                <Menu size={20} />
              </button>
            </header>

            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/apply" element={<ApplyLeave />} />
              <Route path="/approvals" element={<Approvals />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ToastProvider>
  );
}
