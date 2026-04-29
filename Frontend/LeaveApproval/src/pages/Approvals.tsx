import { useEffect, useState } from "react";
import axios from "axios";

export default function Approvals() {
  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    load();
  }, []);

  const load = () => {
    axios.get("http://localhost:5000/api/leaverequests")
      .then(res => setRequests(res.data));
  };

  return (
    <div>
      <h1>Approvals</h1>

      <table border={1} cellPadding={10}>
        <thead>
          <tr>
            <th>EmployeeId</th>
            <th>Date From</th>
            <th>Date To</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {requests.map(x => (
            <tr key={x.id}>
              <td>{x.employeeId}</td>
              <td>{x.dateFrom?.substring(0,10)}</td>
              <td>{x.dateTo?.substring(0,10)}</td>
              <td>{x.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}