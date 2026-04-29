import { useEffect, useState } from "react";
import axios from "axios";

export default function ApplyLeave() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [form, setForm] = useState({
    employeeId: "",
    dateFrom: "",
    dateTo: "",
    reason: ""
  });

  useEffect(() => {
    axios.get("http://localhost:5000/api/employees")
      .then(res => setEmployees(res.data));
  }, []);

  const submit = async () => {
    await axios.post("http://localhost:5000/api/leaverequests", form);
    alert("Leave submitted");
  };

  return (
    <div>
      <h1>Apply Leave</h1>

      <select onChange={e => setForm({ ...form, employeeId: e.target.value })}>
        <option>Select Employee</option>
        {employees.map(emp => (
          <option key={emp.id} value={emp.id}>{emp.name}</option>
        ))}
      </select>

      <br /><br />

      <input type="date"
        onChange={e => setForm({ ...form, dateFrom: e.target.value })}
      />

      <br /><br />

      <input type="date"
        onChange={e => setForm({ ...form, dateTo: e.target.value })}
      />

      <br /><br />

      <input
        placeholder="Reason"
        onChange={e => setForm({ ...form, reason: e.target.value })}
      />

      <br /><br />

      <button onClick={submit}>Submit</button>
    </div>
  );
}