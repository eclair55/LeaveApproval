import { useEffect, useState } from "react";
import api from "../services/api";
import { PageCard } from "../components/PageCard";
import { Trash2, Users, Search } from "lucide-react";
import { SkeletonTable, EmptyState } from "../components/Feedback";
import { ConfirmModal } from "../components/ConfirmModal";
import { useToast } from "../components/Toast";

interface Employee {
  id: number;
  name: string;
  department: string;
  vacationBalance: number;
  sickBalance: number;
  emergencyBalance: number;
}

export default function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    api.get("/employees")
      .then(res => setEmployees(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await api.delete(`/employees/${deleteId}`);
      showToast("Employee deleted successfully", "success");
      setDeleteId(null);
      load();
    } catch (err: any) {
      showToast("Error deleting employee", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PageCard
      title="Employees"
      subtitle={`Manage ${employees.length} company employees`}
    >
      <div className="filters-bar" style={{ marginBottom: '2rem' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="filter-input"
            style={{ paddingLeft: '40px' }}
            placeholder="Search by name or department..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={5} cols={4} />
      ) : filteredEmployees.length === 0 ? (
        <EmptyState
          message={searchTerm ? "No employees match your search." : "No employees found."}
          icon={<Users size={48} />}
        />
      ) : (
        <div className="table-responsive card">
          <table style={{ margin: 0 }}>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Leave Balances (V/S/E)</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map(emp => (
                <tr key={emp.id}>
                  <td>
                    <div className="flex items-center gap-4">
                      <div className="avatar">
                        {emp.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                      </div>
                      <div style={{ fontWeight: 600 }}>{emp.name}</div>
                    </div>
                  </td>
                  <td>{emp.department}</td>
                  <td>
                    <div className="flex gap-4">
                      <span title="Vacation" style={{ color: 'var(--success)', fontWeight: 600 }}>{emp.vacationBalance}d</span>
                      <span title="Sick" style={{ color: 'var(--warning)', fontWeight: 600 }}>{emp.sickBalance}d</span>
                      <span title="Emergency" style={{ color: 'var(--danger)', fontWeight: 600 }}>{emp.emergencyBalance}d</span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-outline"
                      style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                      onClick={() => setDeleteId(emp.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message="Are you sure you want to delete this employee? This action will also remove all their leave records and cannot be undone."
        type="danger"
        confirmText="Delete"
        isLoading={isDeleting}
      />
    </PageCard>
  );
}
