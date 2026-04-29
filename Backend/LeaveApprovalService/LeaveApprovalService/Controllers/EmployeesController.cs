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
}