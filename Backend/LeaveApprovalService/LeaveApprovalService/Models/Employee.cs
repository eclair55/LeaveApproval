namespace LeaveApprovalService.Models;

public class Employee
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Department { get; set; } = "";
    public decimal VacationBalance { get; set; } = 15;
    public decimal SickBalance { get; set; } = 10;
    public decimal EmergencyBalance { get; set; } = 5;
}