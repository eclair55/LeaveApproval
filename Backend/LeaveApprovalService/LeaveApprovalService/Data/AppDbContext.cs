using LeaveApprovalService.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace LeaveApprovalService.Data;


public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options) { }

    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<LeaveRequest> LeaveRequests => Set<LeaveRequest>();
}