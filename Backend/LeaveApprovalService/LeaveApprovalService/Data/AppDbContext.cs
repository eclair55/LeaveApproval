using LeaveApprovalService.Models;
using Microsoft.EntityFrameworkCore;

namespace LeaveApprovalService.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    // REMOVE OnConfiguring InMemoryDatabase
    // This was causing migration/provider conflicts.
    // Provider should come from Program.cs / DI registration only.

    public DbSet<Employee> Employees { get; set; }
    public DbSet<LeaveRequest> LeaveRequests { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.HasKey(e => e.Id);
        });

        modelBuilder.Entity<LeaveRequest>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.HasOne(l => l.Employee)
                  .WithMany()
                  .HasForeignKey(l => l.EmployeeId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<LeaveRequest>(entity =>
        {
            entity.Property(x => x.DateFrom)
                  .HasColumnType("timestamp without time zone");

            entity.Property(x => x.DateTo)
                  .HasColumnType("timestamp without time zone");
        });
    }
}