import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { EmployeeModal } from '../components/EmployeeModal';
import { Plus, Edit2, Trash2, Search, LogOut, Users, Settings, PieChart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const API_URL = 'http://localhost:5001/api/employees';

  const fetchEmployees = async () => {
    try {
      const response = await axios.get(API_URL);
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSave = async (employeeData) => {
    try {
      if (editingEmployee) {
        // Update existing employee
        const response = await axios.put(`${API_URL}/${editingEmployee._id}`, employeeData);
        setEmployees(employees.map(emp => emp._id === editingEmployee._id ? response.data : emp));
      } else {
        // Create new employee
        const response = await axios.post(API_URL, employeeData);
        setEmployees([response.data, ...employees]);
      }
      setIsModalOpen(false);
      setEditingEmployee(null);
    } catch (error) {
      console.error('Error saving employee:', error);
      alert('Error saving employee details. Check console.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee record?')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        setEmployees(employees.filter(emp => emp._id !== id));
      } catch (error) {
        console.error('Error deleting employee:', error);
      }
    }
  };

  const openEditModal = (employee) => {
    setEditingEmployee(employee);
    setIsModalOpen(true);
  };

  const openNewModal = () => {
    setEditingEmployee(null);
    setIsModalOpen(true);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredEmployees = employees.filter(emp => 
    (emp.firstName + ' ' + emp.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '0.5rem' }}>
            <Users size={24} color="white" />
          </div>
          StaffSync
        </div>
        
        <nav style={{ flex: 1 }}>
          <a href="#" className="nav-link active"><Users size={20} /> Employee Directory</a>
          <a href="#" className="nav-link"><PieChart size={20} /> Analytics</a>
          <a href="#" className="nav-link"><Settings size={20} /> System Settings</a>
        </nav>

        <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              A
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>System Admin</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>admin@staffsync.com</div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn" style={{ width: '100%', background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="header">
          <div>
            <h1 style={{ fontSize: '1.875rem', marginBottom: '0.25rem' }}>Employee Directory</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Manage your organization's workforce via MongoDB</p>
          </div>
          <button className="btn btn-primary" onClick={openNewModal}>
            <Plus size={18} /> Add Employee
          </button>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input 
                type="text" 
                className="form-input" 
                placeholder="Search employees..." 
                style={{ paddingLeft: '2.5rem' }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Contact Info</th>
                  <th>Department / Role</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map(emp => (
                  <tr key={emp._id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{emp.firstName} {emp.lastName}</div>
                    </td>
                    <td><div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{emp.email}</div></td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{emp.department}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{emp.position}</div>
                    </td>
                    <td>
                      <span className={`badge ${emp.status === 'Active' ? 'badge-active' : 'badge-inactive'}`}>
                        {emp.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="icon-button primary" onClick={() => openEditModal(emp)}><Edit2 size={18} /></button>
                      <button className="icon-button danger" onClick={() => handleDelete(emp._id)}><Trash2 size={18} /></button>
                    </td>
                  </tr>
                ))}
                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                      No employees found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <EmployeeModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
        employee={editingEmployee} 
      />
    </div>
  );
};
