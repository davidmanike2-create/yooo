import { useEffect, useState } from 'react';
import api from '../api.js';
import EmployeeForm from '../components/EmployeeForm.jsx';

function Dashboard({ token }) {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [status, setStatus] = useState('');

  const loadData = async () => {
    try {
      const [employeeData, departmentData] = await Promise.all([
        api.getEmployees(token, search),
        api.getDepartments(token)
      ]);
      setEmployees(employeeData);
      setDepartments(departmentData);
    } catch (error) {
      setStatus(error.message);
    }
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setStatus('');
  };

  const handleSave = async (data) => {
    try {
      if (editing) {
        await api.updateEmployee(token, editing.ID, data);
        setStatus('Employee updated successfully');
      } else {
        await api.createEmployee(token, data);
        setStatus('Employee added successfully');
      }
      setShowForm(false);
      setEditing(null);
      loadData();
    } catch (error) {
      setStatus(error.message);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${item.EmpFirstName} ${item.EmpLastName}?`)) return;
    try {
      await api.deleteEmployee(token, item.ID);
      setStatus('Employee deleted');
      loadData();
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <div className="page-panel">
      <div className="page-toolbar">
        <div style={{ flex: '1 1 240px' }}>
          <input
            className="input-group"
            placeholder="Search by name, position, department"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>
        <button className="button-primary" onClick={openAdd}>
          Add Employee
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Position</th>
              <th>Department</th>
              <th>Salary</th>
              <th>Pay Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.ID}>
                <td>{employee.EmpFirstName} {employee.EmpLastName}</td>
                <td>{employee.Position}</td>
                <td>{employee.DepartementName}</td>
                <td>{employee.NetSalary?.toLocaleString() ?? '—'} RWF</td>
                <td>{employee.PayDate || '—'}</td>
                <td style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="button-secondary" onClick={() => openEdit(employee)}>
                    Edit
                  </button>
                  <button className="button-danger" onClick={() => handleDelete(employee)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {status && <div className="status-message">{status}</div>}
      {showForm && (
        <EmployeeForm
          employee={editing}
          departments={departments}
          onCancel={closeForm}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default Dashboard;
