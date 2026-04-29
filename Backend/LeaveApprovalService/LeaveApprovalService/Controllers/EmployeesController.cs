using LeaveApprovalService.Data;
using Microsoft.AspNetCore.Mvc;

namespace LeaveApprovalService.Controllers;
[ApiController]
[Route("api/[controller]")]
public class EmployeesController : ControllerBase
{
    private readonly AppDbContext _db;

    public EmployeesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public IActionResult Get()
    {
        return Ok(_db.Employees.ToList());
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(int id)
    {
        var employee = _db.Employees.Find(id);
        if (employee == null) return NotFound();

        // Also delete their leave requests to maintain integrity
        var requests = _db.LeaveRequests.Where(x => x.EmployeeId == id);
        _db.LeaveRequests.RemoveRange(requests);

        _db.Employees.Remove(employee);
        _db.SaveChanges();
        return NoContent();
    }
}