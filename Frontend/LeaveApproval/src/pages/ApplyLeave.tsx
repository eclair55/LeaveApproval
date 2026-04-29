import api from "../services/api";
import { useEffect, useState } from "react";
import { PageCard } from "../components/PageCard";
import {
  User,
  Calendar,
  FileText,
  Send,
  Info
} from "lucide-react";
import { useToast } from "../components/Toast";

interface Employee {
  id: number;
  name: string;
  department: string;
  vacationBalance: number;
  sickBalance: number;
  emergencyBalance: number;
}

export default function ApplyLeave() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [form, setForm] = useState({
    employeeId: "",
    leaveType: "Vacation",
    dateFrom: "",
    dateTo: "",
    reason: ""
  });
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = () => {
    api.get("/employees")
      .then(res => setEmployees(res.data));
  };

  const handleEmployeeChange = (id: string) => {
    const emp = employees.find(e => e.id === parseInt(id)) || null;
    setSelectedEmployee(emp);
    setForm({ ...form, employeeId: id });
  };

  const submit = async () => {
    if (!form.employeeId || !form.dateFrom || !form.dateTo || !form.reason) {
      showToast("Please fill in all fields.", "warning");
      return;
    }

    const start = new Date(form.dateFrom);
    const end = new Date(form.dateTo);
    if (end < start) {
      showToast("Date To cannot be earlier than Date From.", "error");
      return;
    }

    setLoading(true);
    try {
      await api.post("/leaverequests", form);
      showToast("Leave request submitted successfully!", "success");
      // Reset form
      setForm({
        employeeId: "",
        leaveType: "Vacation",
        dateFrom: "",
        dateTo: "",
        reason: ""
      });
      setSelectedEmployee(null);
      loadEmployees(); // Refresh balances
    } catch (err: any) {
      showToast(err.response?.data || "Error submitting leave request.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageCard
      title="Apply for Leave"
      subtitle="Submit a new leave application for approval"
    >
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: selectedEmployee ? '1.5fr 1fr' : '1fr', gap: '2rem' }}>

          {/* Form Side */}
          <div>
            <div className="form-group">
              <label><User size={14} style={{ marginRight: '4px' }} /> Employee</label>
              <select
                className="input"
                value={form.employeeId}
                onChange={e => handleEmployeeChange(e.target.value)}
              >
                <option value="">Select Employee</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.department})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label><FileText size={14} style={{ marginRight: '4px' }} /> Leave Type</label>
              <select
                className="input"
                value={form.leaveType}
                onChange={e => setForm({ ...form, leaveType: e.target.value })}
              >
                <option value="Vacation">Vacation Leave</option>
                <option value="Sick">Sick Leave</option>
                <option value="Emergency">Emergency Leave</option>
              </select>
            </div>

            <div className="flex gap-4">
              <div className="form-group" style={{ flex: 1 }}>
                <label><Calendar size={14} style={{ marginRight: '4px' }} /> Date From</label>
                <input
                  type="date"
                  className="input"
                  value={form.dateFrom}
                  onChange={e => setForm({ ...form, dateFrom: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label><Calendar size={14} style={{ marginRight: '4px' }} /> Date To</label>
                <input
                  type="date"
                  className="input"
                  value={form.dateTo}
                  onChange={e => setForm({ ...form, dateTo: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label><FileText size={14} style={{ marginRight: '4px' }} /> Reason</label>
              <textarea
                className="input"
                style={{ minHeight: '120px' }}
                placeholder="State your reason for leave..."
                value={form.reason}
                onChange={e => setForm({ ...form, reason: e.target.value })}
              />
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.75rem' }}
              onClick={submit}
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="spinner" style={{ width: '16px', height: '16px', borderTopColor: 'white' }}></div>
                  Submitting...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Send size={18} />
                  Submit Application
                </div>
              )}
            </button>
          </div>

          {/* Balance Side */}
          {selectedEmployee && (
            <div className="animate-in fade-in" style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', height: 'fit-content' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Info size={18} color="var(--primary)" />
                Current Balances
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="card" style={{ padding: '1rem', borderLeft: '4px solid var(--success)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>VACATION</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{selectedEmployee.vacationBalance} <span style={{ fontSize: '0.875rem', fontWeight: 400 }}>days</span></div>
                </div>

                <div className="card" style={{ padding: '1rem', borderLeft: '4px solid var(--warning)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>SICK</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{selectedEmployee.sickBalance} <span style={{ fontSize: '0.875rem', fontWeight: 400 }}>days</span></div>
                </div>

                <div className="card" style={{ padding: '1rem', borderLeft: '4px solid var(--danger)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>EMERGENCY</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{selectedEmployee.emergencyBalance} <span style={{ fontSize: '0.875rem', fontWeight: 400 }}>days</span></div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                * Balances are automatically deducted upon approval.
              </div>
            </div>
          )}
        </div>
      </div>
    </PageCard>
  );
}
