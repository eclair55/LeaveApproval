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
                    Department = "IT"
                },
                new Employee
                {
                    Id = 2,
                    Name = "Maria Santos",
                    Department = "HR"
                },
                new Employee
                {
                    Id = 3,
                    Name = "David Reyes",
                    Department = "Finance"
                },
                new Employee
                {
                    Id = 4,
                    Name = "Anna Garcia",
                    Department = "Admin"
                },
                new Employee
                {
                    Id = 5,
                    Name = "Paul Mendoza",
                    Department = "Operations"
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
                    DateFrom = DateTime.Today.AddDays(2),
                    DateTo = DateTime.Today.AddDays(4),
                    Reason = "Vacation",
                    Status = "Pending"
                },
                new LeaveRequest
                {
                    Id = 2,
                    EmployeeId = 2,
                    DateFrom = DateTime.Today.AddDays(-5),
                    DateTo = DateTime.Today.AddDays(-3),
                    Reason = "Medical Leave",
                    Status = "Approved"
                },
                new LeaveRequest
                {
                    Id = 3,
                    EmployeeId = 3,
                    DateFrom = DateTime.Today.AddDays(7),
                    DateTo = DateTime.Today.AddDays(8),
                    Reason = "Family Event",
                    Status = "Pending"
                },
                new LeaveRequest
                {
                    Id = 4,
                    EmployeeId = 4,
                    DateFrom = DateTime.Today.AddDays(-10),
                    DateTo = DateTime.Today.AddDays(-9),
                    Reason = "Emergency",
                    Status = "Rejected"
                }
            };

        context.LeaveRequests.AddRange(leaveRequests);
        await context.SaveChangesAsync();
    }
}