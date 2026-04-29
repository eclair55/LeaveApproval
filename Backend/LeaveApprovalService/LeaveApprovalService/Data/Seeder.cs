using LeaveApprovalService.Models;

namespace LeaveApprovalService.Data;
public static class Seeder
{
    public static async Task Seed(AppDbContext context)
    {
        context.Database.EnsureCreated();

        // Prevent duplicate seed
        if (context.Employees.Any() || context.LeaveRequests.Any())
            return;

        // Employees
        var employees = new List<Employee>
            {
                new Employee
                {
                    Id = 1,
                    Name = "John Cruz",
                    Department = "IT",
                    VacationBalance = 15,
                    SickBalance = 10,
                    EmergencyBalance = 5
                },
                new Employee
                {
                    Id = 2,
                    Name = "Maria Santos",
                    Department = "HR",
                    VacationBalance = 12,
                    SickBalance = 8,
                    EmergencyBalance = 3
                },
                new Employee
                {
                    Id = 3,
                    Name = "David Reyes",
                    Department = "Finance",
                    VacationBalance = 15,
                    SickBalance = 10,
                    EmergencyBalance = 5
                },
                new Employee
                {
                    Id = 4,
                    Name = "Anna Garcia",
                    Department = "Admin",
                    VacationBalance = 20,
                    SickBalance = 15,
                    EmergencyBalance = 10
                },
                new Employee
                {
                    Id = 5,
                    Name = "Paul Mendoza",
                    Department = "Operations",
                    VacationBalance = 10,
                    SickBalance = 5,
                    EmergencyBalance = 2
                }
            };

        context.Employees.AddRange(employees);
        await context.SaveChangesAsync();

        // Leave Requests
        var leaveRequests = new List<LeaveRequest>
            {
                new LeaveRequest
                {
                    Id = 1,
                    EmployeeId = 1,
                    LeaveType = "Vacation",
                    DateFrom = DateTime.Today.AddDays(2),
                    DateTo = DateTime.Today.AddDays(4),
                    Reason = "Family Trip",
                    Status = "Pending"
                },
                new LeaveRequest
                {
                    Id = 2,
                    EmployeeId = 2,
                    LeaveType = "Sick",
                    DateFrom = DateTime.Today.AddDays(-5),
                    DateTo = DateTime.Today.AddDays(-3),
                    Reason = "Medical Leave",
                    Status = "Approved",
                    ApprovalTimestamp = DateTime.Now.AddDays(-6),
                    ApproverId = 1
                },
                new LeaveRequest
                {
                    Id = 3,
                    EmployeeId = 3,
                    LeaveType = "Vacation",
                    DateFrom = DateTime.Today.AddDays(7),
                    DateTo = DateTime.Today.AddDays(8),
                    Reason = "Personal Matters",
                    Status = "Pending"
                },
                new LeaveRequest
                {
                    Id = 4,
                    EmployeeId = 4,
                    LeaveType = "Emergency",
                    DateFrom = DateTime.Today.AddDays(-10),
                    DateTo = DateTime.Today.AddDays(-9),
                    Reason = "Urgent Home Repairs",
                    Status = "Rejected",
                    RejectionTimestamp = DateTime.Now.AddDays(-11),
                    RejectionRemarks = "Not an emergency"
                }
            };

        context.LeaveRequests.AddRange(leaveRequests);
        await context.SaveChangesAsync();
    }
}