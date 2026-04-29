using LeaveApprovalService.Data;
using LeaveApprovalService.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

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
    public IActionResult Get(string? name, string? type, string? status, DateTime? from, DateTime? to)
    {
        var query = _db.LeaveRequests.Include(x => x.Employee).AsQueryable();

        if (!string.IsNullOrEmpty(name))
            query = query.Where(x => x.Employee != null && x.Employee.Name.Contains(name));

        if (!string.IsNullOrEmpty(type))
            query = query.Where(x => x.LeaveType == type);

        if (!string.IsNullOrEmpty(status))
            query = query.Where(x => x.Status == status);

        if (from.HasValue)
            query = query.Where(x => x.DateFrom >= from.Value);

        if (to.HasValue)
            query = query.Where(x => x.DateTo <= to.Value);

        return Ok(query.ToList());
    }

    [HttpPost]
    public IActionResult Post(LeaveRequest request)
    {
        // Validation: Overlapping dates
        var overlap = _db.LeaveRequests.Any(x =>
            x.EmployeeId == request.EmployeeId &&
            (x.Status == "Pending" || x.Status == "Approved") &&
            ((request.DateFrom >= x.DateFrom && request.DateFrom <= x.DateTo) ||
             (request.DateTo >= x.DateFrom && request.DateTo <= x.DateTo) ||
             (request.DateFrom <= x.DateFrom && request.DateTo >= x.DateTo)));

        if (overlap)
            return BadRequest("Overlapping leave request already exists.");

        request.Id = 0; // Let DB handle identity
        request.Status = "Pending";

        _db.LeaveRequests.Add(request);
        _db.SaveChanges();

        return Ok(request);
    }

    [HttpPost("{id}/approve")]
    public IActionResult Approve(int id)
    {
        var request = _db.LeaveRequests.Include(x => x.Employee).FirstOrDefault(x => x.Id == id);
        if (request == null) return NotFound();
        if (request.Status != "Pending") return BadRequest("Only pending requests can be approved.");

        var employee = request.Employee;
        if (employee == null) return BadRequest("Employee not found.");

        int days = (request.DateTo - request.DateFrom).Days + 1;

        // Deduct balance
        if (request.LeaveType == "Vacation")
        {
            if (employee.VacationBalance < days) return BadRequest("Insufficient Vacation Balance.");
            employee.VacationBalance -= days;
        }
        else if (request.LeaveType == "Sick")
        {
            if (employee.SickBalance < days) return BadRequest("Insufficient Sick Balance.");
            employee.SickBalance -= days;
        }
        else if (request.LeaveType == "Emergency")
        {
            if (employee.EmergencyBalance < days) return BadRequest("Insufficient Emergency Balance.");
            employee.EmergencyBalance -= days;
        }

        request.Status = "Approved";
        request.ApprovalTimestamp = DateTime.Now;
        request.ApproverId = 1; // Defaulting to 1 for this exercise

        _db.SaveChanges();
        return Ok(request);
    }

    [HttpPost("{id}/reject")]
    public IActionResult Reject(int id, [FromBody] RejectionDto rejection)
    {
        var request = _db.LeaveRequests.FirstOrDefault(x => x.Id == id);
        if (request == null) return NotFound();
        if (request.Status != "Pending") return BadRequest("Only pending requests can be rejected.");

        request.Status = "Rejected";
        request.RejectionTimestamp = DateTime.Now;
        request.RejectionRemarks = rejection.Remarks;

        _db.SaveChanges();
        return Ok(request);
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(int id)
    {
        var request = _db.LeaveRequests.Find(id);
        if (request == null) return NotFound();

        _db.LeaveRequests.Remove(request);
        _db.SaveChanges();
        return NoContent();
    }

    public class RejectionDto
    {
        public string? Remarks { get; set; }
    }
}