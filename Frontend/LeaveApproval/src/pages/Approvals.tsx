import api from "../services/api";
import { useEffect, useState } from "react";
import { PageCard } from "../components/PageCard";
import {
  Search,
  X,
  Printer,
  CheckCircle,
  XCircle,
  Trash2,
  Calendar,
  MessageSquare
} from "lucide-react";
import { StatusBadge } from "../components/StatusBadge";
import { SkeletonTable, EmptyState } from "../components/Feedback";
import { ConfirmModal } from "../components/ConfirmModal";
import { useToast } from "../components/Toast";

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
  const [loading, setLoading] = useState(true);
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
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [printRequest, setPrintRequest] = useState<LeaveRequest | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    load();
  }, [filters]);

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.name) params.append("name", filters.name);
    if (filters.type) params.append("type", filters.type);
    if (filters.status) params.append("status", filters.status);
    if (filters.from) params.append("from", filters.from);
    if (filters.to) params.append("to", filters.to);

    api.get(`/leaverequests?${params.toString()}`)
      .then(res => setRequests(res.data))
      .finally(() => setLoading(false));
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;
    setActionLoading(true);
    try {
      await api.post(`/leaverequests/${selectedRequest.id}/approve`);
      showToast("Leave request approved successfully", "success");
      setShowApproveModal(false);
      setSelectedRequest(null);
      load();
    } catch (err: any) {
      showToast(err.response?.data || "Error approving request", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    setActionLoading(true);
    try {
      await api.post(`/leaverequests/${selectedRequest.id}/reject`, {
        remarks: rejectionRemarks
      });
      showToast("Leave request rejected", "info");
      setShowRejectModal(false);
      setRejectionRemarks("");
      setSelectedRequest(null);
      load();
    } catch (err: any) {
      showToast(err.response?.data || "Error rejecting request", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedRequest) return;
    setActionLoading(true);
    try {
      await api.delete(`/leaverequests/${selectedRequest.id}`);
      showToast("Leave record deleted", "success");
      setShowDeleteModal(false);
      setSelectedRequest(null);
      load();
    } catch (err: any) {
      showToast("Error deleting record", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handlePrint = (req: LeaveRequest) => {
    setPrintRequest(req);
    setTimeout(() => {
      window.print();
      setPrintRequest(null);
    }, 100);
  };

  const clearFilters = () => {
    setFilters({name: "", type: "", status: "", from: "", to: ""});
  };

  return (
    <PageCard
      title="Leave Management"
      subtitle="Review and process leave applications"
    >
      <div className="no-print">
        <div className="filters-bar card" style={{ marginBottom: '2rem', padding: '1rem' }}>
          <div style={{ position: 'relative', flex: '1 1 200px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
            <input
              className="filter-input"
              style={{ paddingLeft: '40px' }}
              placeholder="Search Employee..."
              value={filters.name}
              onChange={e => setFilters({...filters, name: e.target.value})}
            />
          </div>

          <select
            className="filter-input"
            style={{ flex: '1 1 150px' }}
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
            style={{ flex: '1 1 150px' }}
            value={filters.status}
            onChange={e => setFilters({...filters, status: e.target.value})}
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

          <div className="flex gap-2" style={{ flex: '1 1 300px' }}>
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
          </div>

          <button className="btn btn-outline" onClick={clearFilters}>
            <X size={16} />
            Clear
          </button>
        </div>

        {loading ? (
          <SkeletonTable rows={6} cols={5} />
        ) : requests.length === 0 ? (
          <EmptyState
            message="No leave requests found matching your criteria."
            icon={<Calendar size={48} />}
          />
        ) : (
          <div className="table-responsive card" style={{ padding: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Date Range</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(x => (
                  <tr key={x.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar">
                          {x.employee?.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '?'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{x.employee?.name || `ID: ${x.employeeId}`}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{x.employee?.department}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 500 }}>{x.leaveType}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2" style={{ fontSize: '0.875rem' }}>
                        <span>{x.dateFrom?.substring(0, 10)}</span>
                        <span style={{ color: 'var(--text-light)' }}>→</span>
                        <span>{x.dateTo?.substring(0, 10)}</span>
                      </div>
                    </td>
                    <td><StatusBadge status={x.status} /></td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        {x.status === "Pending" ? (
                          <>
                            <button
                              className="btn btn-success"
                              style={{ padding: '0.5rem' }}
                              title="Approve"
                              onClick={() => { setSelectedRequest(x); setShowApproveModal(true); }}
                            >
                              <CheckCircle size={18} />
                            </button>
                            <button
                              className="btn btn-danger"
                              style={{ padding: '0.5rem' }}
                              title="Reject"
                              onClick={() => { setSelectedRequest(x); setShowRejectModal(true); }}
                            >
                              <XCircle size={18} />
                            </button>
                          </>
                        ) : (
                          <button
                            className="btn btn-outline"
                            style={{ padding: '0.5rem', color: 'var(--text-light)' }}
                            title="Delete Record"
                            onClick={() => { setSelectedRequest(x); setShowDeleteModal(true); }}
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                        <button
                          className="btn btn-outline"
                          style={{ padding: '0.5rem' }}
                          title="Print Form"
                          onClick={() => handlePrint(x)}
                        >
                          <Printer size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approve Modal */}
      <ConfirmModal
        isOpen={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        onConfirm={handleApprove}
        title="Approve Leave Request"
        message={`Are you sure you want to approve the ${selectedRequest?.leaveType} leave for ${selectedRequest?.employee?.name}?`}
        type="success"
        confirmText="Approve"
        isLoading={actionLoading}
      />

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-icon-wrapper text-danger">
                <XCircle size={24} />
              </div>
              <h3 className="modal-title">Reject Leave Request</h3>
              <button className="modal-close-btn" onClick={() => setShowRejectModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '1rem' }}>Are you sure you want to reject this request? You can provide an optional reason below.</p>
              <div className="form-group">
                <label><MessageSquare size={14} /> Rejection Remarks</label>
                <textarea
                  className="input"
                  style={{ minHeight: '100px' }}
                  placeholder="Reason for rejection..."
                  value={rejectionRemarks}
                  onChange={e => setRejectionRemarks(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowRejectModal(false)} disabled={actionLoading}>Cancel</button>
              <button className="btn btn-danger" onClick={handleReject} disabled={actionLoading}>
                {actionLoading ? "Processing..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Leave Record"
        message="This will permanently remove this leave record from the system. This action cannot be undone."
        type="danger"
        confirmText="Delete"
        isLoading={actionLoading}
      />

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
    </PageCard>
  );
}
