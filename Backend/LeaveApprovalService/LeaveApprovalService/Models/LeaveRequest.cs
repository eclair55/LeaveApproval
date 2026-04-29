namespace LeaveApprovalService.Models;
public class LeaveRequest
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public DateTime DateFrom { get; set; }
    public DateTime DateTo { get; set; }
    public string Reason { get; set; } = "";
    public string Status { get; set; } = "Pending";
}