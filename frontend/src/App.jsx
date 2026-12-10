import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL =
  "https://monika-employee-api-2026-b3gbdnh4dra7gmfg.belgiumcentral-01.azurewebsites.net/employees";

const emptyForm = {
  id: "",
  name: "",
  email: "",
  department: "",
  jobTitle: "",
  salary: "",
};

function App() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEmployees() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to retrieve employees.");
      }

      const data = await response.json();

      const records = Array.isArray(data)
        ? data
        : data.employees || [];

      setEmployees(records);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  const departments = useMemo(
    () => [...new Set(employees.map((emp) => emp.department).filter(Boolean))],
    [employees]
  );

  const filteredEmployees = employees.filter((employee) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(employee.id).toLowerCase().includes(searchText) ||
      String(employee.name).toLowerCase().includes(searchText);

    const matchesDepartment =
      !departmentFilter ||
      employee.department === departmentFilter;

    return matchesSearch && matchesDepartment;
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.id.trim() ||
      !form.name.trim() ||
      !form.email.trim() ||
      !form.department.trim() ||
      !form.jobTitle.trim() ||
      form.salary === ""
    ) {
      alert("Please complete all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    if (!Number.isFinite(Number(form.salary)) || Number(form.salary) <= 0) {
      alert("Salary must be a positive number.");
      return;
    }

    const duplicateId = employees.some(
      (employee) =>
        String(employee.id).toLowerCase() === form.id.trim().toLowerCase() &&
        String(employee.id) !== String(editingId)
    );

    if (duplicateId) {
      alert("An employee with this ID already exists.");
      return;
    }

    const employeeData = {
      id: form.id.trim(),
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      jobTitle: form.jobTitle.trim(),
      salary: Number(form.salary),
    };

    try {
      const response = await fetch(
        editingId === null ? API_URL : `${API_URL}/${editingId}`,
        {
          method: editingId === null ? "POST" : "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(employeeData),
        }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || "Unable to save employee.");
      }

      alert(editingId === null ? "Employee added successfully!" : "Employee updated successfully!");

      resetForm();
      await loadEmployees();
    } catch (err) {
      alert(err.message);
    }
  }

  function handleEdit(employee) {
    setEditingId(employee.id);

    setForm({
      id: String(employee.id ?? ""),
      name: employee.name ?? "",
      email: employee.email ?? "",
      department: employee.department ?? "",
      jobTitle: employee.jobTitle ?? employee.job_title ?? "",
      salary: String(employee.salary ?? ""),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete employee.");
      }

      alert("Employee deleted successfully!");
      await loadEmployees();
    } catch (err) {
      alert(err.message);
    }
  }
const totalEmployees = employees.length;

const totalDepartments = departments.length;

const averageSalary =
  totalEmployees > 0
    ? employees.reduce(
        (total, employee) => total + Number(employee.salary || 0),
        0
      ) / totalEmployees
    : 0;
  return (
    <main className="app-container">
      <header className="app-header">
        <div>
          <h1>Employee Management System</h1>
          <p>Manage your employee records in one place.</p>
        </div>
      </header>
      <section className="dashboard-cards">

  <div className="summary-card">
    <p>Total Employees</p>
    <h2>{totalEmployees}</h2>
    <span>Employees registered</span>
  </div>

  <div className="summary-card">
    <p>Total Departments</p>
    <h2>{totalDepartments}</h2>
    <span>Active departments</span>
  </div>

  <div className="summary-card">
    <p>Average Salary</p>
    <h2>
      ${averageSalary.toLocaleString("en-US", {
        maximumFractionDigits: 2
      })}
    </h2>
    <span>Average employee salary</span>
  </div>

</section>

      <section className="employee-form-section">
        <h2>{editingId === null ? "Add New Employee" : "Update Employee"}</h2>

       <form onSubmit={handleSubmit} className="employee-form">

  <div className="form-group">
    <label>Employee ID</label>
    <input
      name="id"
      placeholder="Enter employee ID"
      value={form.id}
      onChange={handleChange}
      disabled={editingId !== null}
      required
    />
  </div>

  <div className="form-group">
    <label>Employee Name</label>
    <input
      name="name"
      placeholder="Enter full name"
      value={form.name}
      onChange={handleChange}
      required
    />
  </div>

  <div className="form-group">
    <label>Email Address</label>
    <input
      name="email"
      type="email"
      placeholder="Enter email address"
      value={form.email}
      onChange={handleChange}
      required
    />
  </div>
<div className="form-group">
  <label>Department</label>

  <select
    name="department"
    value={form.department}
    onChange={handleChange}
    required
  >
    <option value="">Select Department</option>
    <option value="IT">IT</option>
    <option value="HR">HR</option>
    <option value="Finance">Finance</option>
    <option value="Marketing">Marketing</option>
    <option value="Sales">Sales</option>
    <option value="Operations">Operations</option>
    <option value="Testing">Testing</option>
  </select>
</div>

  <div className="form-group">
    <label>Job Title</label>
    <input
      name="jobTitle"
      placeholder="Enter job title"
      value={form.jobTitle}
      onChange={handleChange}
      required
    />
  </div>

  <div className="form-group">
    <label>Salary</label>
    <input
      name="salary"
      type="number"
      min="0.01"
      step="0.01"
      placeholder="Enter salary"
      value={form.salary}
      onChange={handleChange}
      required
    />
  </div>

  <div className="form-actions">
    <button type="submit">
      {editingId === null ? "Add Employee" : "Save Changes"}
    </button>

    {editingId !== null && (
      <button
        type="button"
        className="cancel-button"
        onClick={resetForm}
      >
        Cancel
      </button>
    )}
  </div>

</form>
      </section>

      <section className="employee-list-section">
        <h2>Employee Records</h2>
        <h3>Manage Employees</h3>
        <div className="filter-controls">
          <input
            type="search"
            placeholder="Search by employee name or ID"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value)}
          >
            <option value="">All Departments</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>

        {loading && <p>Loading employees...</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading && !error && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Job Title</th>
                  <th>Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.id}</td>
                    <td>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>
  <span className="department-badge">
    {employee.department}
  </span>
</td>
                    <td>{employee.jobTitle ?? employee.job_title}</td>
                    <td>{employee.salary}</td>
                    <td>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => handleEdit(employee)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => handleDelete(employee.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan="7">No employee records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;