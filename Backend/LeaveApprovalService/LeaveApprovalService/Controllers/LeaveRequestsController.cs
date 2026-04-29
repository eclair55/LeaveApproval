using LeaveApprovalService.Data;
using LeaveApprovalService.Models;
using Microsoft.AspNetCore.Mvc;

namespace LeaveApprovalService.Controllers;
[ApiController]
[Route("api/[controller]")]
public class LeaveRequestsController : ControllerBase
{
    private readonly AppDbContext _db;

    public LeaveRequestsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public IActionResult Get()
    {
        return Ok(_db.LeaveRequests.ToList());
    }

    [HttpPost]
    public IActionResult Post(LeaveRequest request)
    {
        request.Id = _db.LeaveRequests.Count() + 1;
        request.Status = "Pending";

        _db.LeaveRequests.Add(request);
        _db.SaveChanges();

        return Ok(request);
    }
}