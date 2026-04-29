namespace LeaveApprovalService.Models;
public class LeaveRequest
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string LeaveType { get; set; } = "Vacation"; // Vacation, Sick, Emergency
    public DateTime DateFrom { get; set; }
    public DateTime DateTo { get; set; }
    public string Reason { get; set; } = "";
    public string Status { get; set; } = "Pending";

    public int? ApproverId { get; set; }
    public DateTime? ApprovalTimestamp { get; set; }
    public string? RejectionRemarks { get; set; }
    public DateTime? RejectionTimestamp { get; set; }

    public Employee? Employee { get; set; }
}