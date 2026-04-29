import api from "../services/api";
import { useEffect, useState } from "react";
import { PageCard } from "../components/PageCard";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  RefreshCw
} from "lucide-react";
import { LoadingSpinner } from "../components/Feedback";

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approvedThisMonth: 0,
    rejected: 0,
    onLeaveToday: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = () => {
    setLoading(true);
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
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const statCards = [
    { label: "TOTAL REQUESTS", value: stats.total, icon: <ClipboardList />, color: "var(--text-muted)" },
    { label: "PENDING REQUESTS", value: stats.pending, icon: <Clock />, color: "var(--warning)" },
    { label: "APPROVED (THIS MONTH)", value: stats.approvedThisMonth, icon: <CheckCircle2 />, color: "var(--success)" },
    { label: "REJECTED", value: stats.rejected, icon: <XCircle />, color: "var(--danger)" },
    { label: "ON LEAVE TODAY", value: stats.onLeaveToday, icon: <Calendar />, color: "var(--primary)" },
  ];

  return (
    <PageCard
      title="Dashboard"
      subtitle="Overview of leave management statistics"
      actions={
        <button className="btn btn-outline" onClick={fetchStats} disabled={loading}>
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      }
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="stats-grid">
          {statCards.map((stat, i) => (
            <div key={i} className="card stat-card">
              <div className="stat-header">
                <span className="stat-label">{stat.label}</span>
                <div className="stat-icon" style={{ color: stat.color }}>
                  {stat.icon}
                </div>
              </div>
              <div className="stat-value" style={{ color: stat.color }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageCard>
  );
}
