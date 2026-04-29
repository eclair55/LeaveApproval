import api from "../services/api";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approvedThisMonth: 0,
    rejected: 0,
    onLeaveToday: 0
  });

  useEffect(() => {
    api.get("/leaverequests")
      .then(res => {
        const data = res.data as any[];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const statsUpdate = {
          total: data.length,
          pending: data.filter(x => x.status === "Pending").length,
          approvedThisMonth: data.filter(x =>
            x.status === "Approved" &&
            new Date(x.approvalTimestamp).getMonth() === today.getMonth() &&
            new Date(x.approvalTimestamp).getFullYear() === today.getFullYear()
          ).length,
          rejected: data.filter(x => x.status === "Rejected").length,
          onLeaveToday: data.filter(x => {
            const from = new Date(x.dateFrom);
            const to = new Date(x.dateTo);
            return x.status === "Approved" && today >= from && today <= to;
          }).length
        };
        setStats(statsUpdate);
      });
  }, []);

  return (
    <div className="container">
      <h1 style={{ marginBottom: "2rem" }}>Dashboard</h1>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-title">TOTAL REQUESTS</div>
          <div className="card-value">{stats.total}</div>
        </div>
        <div className="card">
          <div className="card-title">PENDING REQUESTS</div>
          <div className="card-value" style={{ color: "var(--warning)" }}>{stats.pending}</div>
        </div>
        <div className="card">
          <div className="card-title">APPROVED (THIS MONTH)</div>
          <div className="card-value" style={{ color: "var(--success)" }}>{stats.approvedThisMonth}</div>
        </div>
        <div className="card">
          <div className="card-title">REJECTED</div>
          <div className="card-value" style={{ color: "var(--danger)" }}>{stats.rejected}</div>
        </div>
        <div className="card">
          <div className="card-title">ON LEAVE TODAY</div>
          <div className="card-value" style={{ color: "var(--primary)" }}>{stats.onLeaveToday}</div>
        </div>
      </div>
    </div>
  );
}