import api from "../services/api";
import { useEffect, useState } from "react";

interface LeaveRequest {
  id: number;
  employeeId: number;
  employee?: { name: string; department: string };
  dateFrom: string;
  dateTo: string;
  leaveType: string;
  status: string;
  reason: string;
}

export default function Approvals() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [filters, setFilters] = useState({
    name: "",
    type: "",
    status: "",
    from: "",
    to: ""
  });

  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [rejectionRemarks, setRejectionRemarks] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [printRequest, setPrintRequest] = useState<LeaveRequest | null>(null);

  useEffect(() => {
    load();
  }, [filters]);

  const load = () => {
    const params = new URLSearchParams();
    if (filters.name) params.append("name", filters.name);
    if (filters.type) params.append("type", filters.type);
    if (filters.status) params.append("status", filters.status);
    if (filters.from) params.append("from", filters.from);
    if (filters.to) params.append("to", filters.to);

    api.get(`/leaverequests?${params.toString()}`)
      .then(res => setRequests(res.data));
  };

  const handleApprove = async (id: number) => {
    if (!window.confirm("Are you sure you want to approve this request?")) return;
    try {
      await api.post(`/leaverequests/${id}/approve`);
      load();
    } catch (err: any) {
      alert(err.response?.data || "Error approving request");
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    try {
      await api.post(`/leaverequests/${selectedRequest.id}/reject`, {
        remarks: rejectionRemarks
      });
      setShowRejectModal(false);
      setRejectionRemarks("");
      setSelectedRequest(null);
      load();
    } catch (err: any) {
      alert(err.response?.data || "Error rejecting request");
    }
  };

  const openRejectModal = (req: LeaveRequest) => {
    setSelectedRequest(req);
    setShowRejectModal(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending": return <span className="badge badge-pending">Pending</span>;
      case "Approved": return <span className="badge badge-approved">Approved</span>;
      case "Rejected": return <span className="badge badge-rejected">Rejected</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const handlePrint = (req: LeaveRequest) => {
    setPrintRequest(req);
    setTimeout(() => {
      window.print();
      setPrintRequest(null);
    }, 100);
  };

  return (
    <div className="container">
      <div className="no-print">
        <h1>Leave Management</h1>

        <div className="filters-bar">
          <input
            className="filter-input"
            placeholder="Search Employee..."
            value={filters.name}
            onChange={e => setFilters({...filters, name: e.target.value})}
          />
          <select
            className="filter-input"
            value={filters.type}
            onChange={e => setFilters({...filters, type: e.target.value})}
          >
            <option value="">All Types</option>
            <option value="Vacation">Vacation</option>
            <option value="Sick">Sick</option>
            <option value="Emergency">Emergency</option>
          </select>
          <select
            className="filter-input"
            value={filters.status}
            onChange={e => setFilters({...filters, status: e.target.value})}
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <input
            type="date"
            className="filter-input"
            value={filters.from}
            onChange={e => setFilters({...filters, from: e.target.value})}
          />
          <input
            type="date"
            className="filter-input"
            value={filters.to}
            onChange={e => setFilters({...filters, to: e.target.value})}
          />
          <button className="btn btn-outline" onClick={() => setFilters({name: "", type: "", status: "", from: "", to: ""})}>
            Clear Filters
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Leave Type</th>
                <th>Date Range</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(x => (
                <tr key={x.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{x.employee?.name || `ID: ${x.employeeId}`}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{x.employee?.department}</div>
                  </td>
                  <td>{x.leaveType}</td>
                  <td>
                    {x.dateFrom?.substring(0, 10)} to {x.dateTo?.substring(0, 10)}
                  </td>
                  <td>{getStatusBadge(x.status)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {x.status === "Pending" && (
                        <>
                          <button className="btn btn-success" onClick={() => handleApprove(x.id)}>Approve</button>
                          <button className="btn btn-danger" onClick={() => openRejectModal(x)}>Reject</button>
                        </>
                      )}
                      <button className="btn btn-outline" onClick={() => handlePrint(x)}>Print</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Reject Leave Request</h3>
            <p>Optional: Add a reason for rejection</p>
            <textarea
              className="filter-input"
              style={{ width: '100%', minHeight: '100px', marginBottom: '1rem' }}
              value={rejectionRemarks}
              onChange={e => setRejectionRemarks(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button className="btn btn-outline" onClick={() => setShowRejectModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleReject}>Confirm Reject</button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Form */}
      {printRequest && (
        <div className="print-only leave-form-print">
          <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>LEAVE APPLICATION FORM</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div><strong>Company Name:</strong> ACME Corp HR</div>
            <div><strong>Date Filed:</strong> {new Date().toLocaleDateString()}</div>
            <div><strong>Employee Name:</strong> {printRequest.employee?.name}</div>
            <div><strong>Department:</strong> {printRequest.employee?.department}</div>
            <div><strong>Leave Type:</strong> {printRequest.leaveType}</div>
            <div><strong>Status:</strong> {printRequest.status}</div>
            <div><strong>Date From:</strong> {printRequest.dateFrom?.substring(0, 10)}</div>
            <div><strong>Date To:</strong> {printRequest.dateTo?.substring(0, 10)}</div>
            <div><strong>Number of Days:</strong> {Math.ceil((new Date(printRequest.dateTo).getTime() - new Date(printRequest.dateFrom).getTime()) / (1000 * 3600 * 24)) + 1}</div>
            <div style={{ gridColumn: 'span 2' }}>
                <strong>Reason:</strong><br />
                {printRequest.reason}
            </div>
          </div>

          <div style={{ marginTop: '4rem', display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ borderTop: '1px solid black', width: '200px', textAlign: 'center' }}>Employee Signature</div>
            <div style={{ borderTop: '1px solid black', width: '200px', textAlign: 'center' }}>Approver Signature</div>
          </div>
        </div>
      )}
    </div>
  );
}