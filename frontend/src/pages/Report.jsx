import { useEffect, useState } from 'react';
import api from '../api.js';

function Report({ token }) {
  const [report, setReport] = useState({ records: [], totals: [] });
  const [error, setError] = useState('');

  useEffect(() => {
    const loadReport = async () => {
      try {
        const data = await api.getReport(token);
        setReport(data);
      } catch (err) {
        setError(err.message);
      }
    };
    loadReport();
  }, [token]);

  return (
    <div className="page-panel">
      <h2>Payroll Report</h2>
      <div className="card-row" style={{ marginBottom: '18px' }}>
        {report.totals.map((total) => (
          <div className="report-card" key={total.Department}>
            <strong>{total.Department}</strong>
            <div>Total Paid</div>
            <div style={{ fontSize: '1.25rem', marginTop: '8px' }}>
              {Number(total.TotalPaid).toLocaleString()} RWF
            </div>
          </div>
        ))}
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Position</th>
              <th>Department</th>
              <th>Salary</th>
              <th>Pay Date</th>
            </tr>
          </thead>
          <tbody>
            {report.records.map((record, index) => (
              <tr key={`${record.EmployeeName}-${index}`}>
                <td>{record.EmployeeName}</td>
                <td>{record.Position}</td>
                <td>{record.Department}</td>
                <td>{Number(record.NetSalary).toLocaleString()} RWF</td>
                <td>{record.PayDate}</td>
              </tr>
            ))}
            {report.records.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                  No payroll records available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {error && <div className="status-message">{error}</div>}
    </div>
  );
}

export default Report;
