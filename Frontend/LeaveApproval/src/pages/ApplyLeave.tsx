import api from "../services/api";
import { useEffect, useState } from "react";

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
      alert("Please fill in all fields.");
      return;
    }

    const start = new Date(form.dateFrom);
    const end = new Date(form.dateTo);
    if (end < start) {
      alert("Date To cannot be earlier than Date From.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/leaverequests", form);
      alert("Leave request submitted successfully!");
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
      alert(err.response?.data || "Error submitting leave request. Check for overlapping dates.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h2>Apply for Leave</h2>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Employee</label>
          <select
            className="filter-input"
            style={{ width: '100%' }}
            value={form.employeeId}
            onChange={e => handleEmployeeChange(e.target.value)}
          >
            <option value="">Select Employee</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>{emp.name} ({emp.department})</option>
            ))}
          </select>
        </div>

        {selectedEmployee && (
          <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '1.5rem' }}>
            <div className="card" style={{ padding: '0.75rem', textAlign: 'center' }}>
              <div className="card-title" style={{ fontSize: '0.7rem' }}>VACATION</div>
              <div style={{ fontWeight: 700 }}>{selectedEmployee.vacationBalance}</div>
            </div>
            <div className="card" style={{ padding: '0.75rem', textAlign: 'center' }}>
              <div className="card-title" style={{ fontSize: '0.7rem' }}>SICK</div>
              <div style={{ fontWeight: 700 }}>{selectedEmployee.sickBalance}</div>
            </div>
            <div className="card" style={{ padding: '0.75rem', textAlign: 'center' }}>
              <div className="card-title" style={{ fontSize: '0.7rem' }}>EMERGENCY</div>
              <div style={{ fontWeight: 700 }}>{selectedEmployee.emergencyBalance}</div>
            </div>
          </div>
        )}

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Leave Type</label>
          <select
            className="filter-input"
            style={{ width: '100%' }}
            value={form.leaveType}
            onChange={e => setForm({ ...form, leaveType: e.target.value })}
          >
            <option value="Vacation">Vacation Leave</option>
            <option value="Sick">Sick Leave</option>
            <option value="Emergency">Emergency Leave</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Date From</label>
            <input
              type="date"
              className="filter-input"
              style={{ width: '100%' }}
              value={form.dateFrom}
              onChange={e => setForm({ ...form, dateFrom: e.target.value })}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Date To</label>
            <input
              type="date"
              className="filter-input"
              style={{ width: '100%' }}
              value={form.dateTo}
              onChange={e => setForm({ ...form, dateTo: e.target.value })}
            />
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Reason</label>
          <textarea
            className="filter-input"
            style={{ width: '100%', minHeight: '100px' }}
            placeholder="State your reason..."
            value={form.reason}
            onChange={e => setForm({ ...form, reason: e.target.value })}
          />
        </div>

        <button
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}
          onClick={submit}
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit Leave Application"}
        </button>
      </div>
    </div>
  );
}