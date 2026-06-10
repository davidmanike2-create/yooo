import { useEffect, useState } from 'react';

function EmployeeForm({ employee, departments, onCancel, onSave }) {
  const [values, setValues] = useState({
    EmpFirstName: employee?.EmpFirstName || '',
    EmpLastName: employee?.EmpLastName || '',
    Position: employee?.Position || '',
    Address: employee?.Address || '',
    Telephone: employee?.Telephone || '',
    Gender: employee?.Gender || 'Male',
    hiredDate: employee?.hiredDate || new Date().toISOString().slice(0, 10),
    DepartementCode: employee?.DepartementCode || departments[0]?.DepartementCode || ''
  });

  const [salaryPreview, setSalaryPreview] = useState({ gross: 0, deductions: 0, net: 0 });

  useEffect(() => {
    const department = departments.find((dept) => dept.DepartementCode === values.DepartementCode);
    if (department) {
      setSalaryPreview({
        gross: department.GrossSalary,
        deductions: department.Deductions,
        net: department.GrossSalary - department.Deductions
      });
    }
  }, [values.DepartementCode, departments]);

  const handleChange = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave(values);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <h3>{employee ? 'Edit Employee' : 'Add Employee'}</h3>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-group">
            <label>First Name</label>
            <input value={values.EmpFirstName} onChange={handleChange('EmpFirstName')} required />
          </div>
          <div className="input-group">
            <label>Last Name</label>
            <input value={values.EmpLastName} onChange={handleChange('EmpLastName')} required />
          </div>
          <div className="input-group">
            <label>Position</label>
            <input value={values.Position} onChange={handleChange('Position')} required />
          </div>
          <div className="input-group">
            <label>Department</label>
            <select value={values.DepartementCode} onChange={handleChange('DepartementCode')} required>
              {departments.map((dept) => (
                <option key={dept.DepartementCode} value={dept.DepartementCode}>
                  {dept.DepartementName}
                </option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label>Telephone</label>
            <input value={values.Telephone} onChange={handleChange('Telephone')} />
          </div>
          <div className="input-group">
            <label>Gender</label>
            <select value={values.Gender} onChange={handleChange('Gender')}>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div className="input-group">
            <label>Hired Date</label>
            <input type="date" value={values.hiredDate} onChange={handleChange('hiredDate')} required />
          </div>
          <div className="input-group" style={{ gridColumn: '1 / -1' }}>
            <label>Address</label>
            <textarea value={values.Address} onChange={handleChange('Address')} rows={3} />
          </div>
          <div className="report-card">
            <strong>Salary preview</strong>
            <div>Gross: {salaryPreview.gross.toLocaleString()} RWF</div>
            <div>Deductions: {salaryPreview.deductions.toLocaleString()} RWF</div>
            <div>Net: {salaryPreview.net.toLocaleString()} RWF</div>
          </div>
          <div style={{ display: 'flex', gap: '12px', gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
            <button type="button" className="button-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="button-primary">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmployeeForm;
