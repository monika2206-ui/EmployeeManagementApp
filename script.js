let allEmployees = [];

const API_URL = "https://monika-employee-api-2026-b3gbdnh4dra7gmfg.belgiumcentral-01.azurewebsites.net/employees";

const form = document.getElementById("employeeForm");

// Send employee details to the backend
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const employee = {
        id: document.getElementById("employeeId").value,
        name: document.getElementById("employeeName").value,
        email: document.getElementById("employeeEmail").value,
        department: document.getElementById("department").value,
        jobTitle: document.getElementById("jobTitle").value,
        salary: document.getElementById("salary").value
    };

    try {
        // Check for duplicate Employee ID
        const existingResponse = await fetch(API_URL);
        const existingEmployees = await existingResponse.json();

        const duplicate = existingEmployees.some(
            emp => emp.id == employee.id
        );

        if (duplicate) {
            alert("Employee ID already exists! Please enter a different ID.");
            return;
        }

        // Save employee
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(employee)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert("Employee saved successfully!");
        await loadEmployees();
        form.reset();

    } catch (error) {
        console.error(error);
        alert("Error saving employee: " + error.message);
    }
});

// GET API - Load employees from database
async function loadEmployees() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load employees");
        }

        const employees = await response.json();
        allEmployees = employees;

        // Get search and filter values
        const searchText = document.getElementById("searchInput").value.toLowerCase();
        const selectedDepartment = document.getElementById("departmentFilter").value;

        // Filter employees
        const filteredEmployees = allEmployees.filter(employee => {
            const matchesSearch =
                employee.name.toLowerCase().includes(searchText) ||
                String(employee.id).includes(searchText);

            const matchesDepartment =
                selectedDepartment === "" ||
                employee.department === selectedDepartment;

            return matchesSearch && matchesDepartment;
        });

        const table = document.getElementById("employeeTable");
        table.innerHTML = "";

        filteredEmployees.forEach(employee => {
            const row = table.insertRow();

            row.insertCell(0).textContent = employee.id;
            row.insertCell(1).textContent = employee.name;
            row.insertCell(2).textContent = employee.email;
            row.insertCell(3).textContent = employee.department;
            row.insertCell(4).textContent = employee.job_title;
            row.insertCell(5).textContent = employee.salary;

            // Create action cell
            const actionCell = row.insertCell(6);

            // Create Edit button
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            actionCell.appendChild(editButton);

            editButton.addEventListener("click", async function() {
                const newName = prompt("Enter employee name:", employee.name);
                if (newName === null) return;

                const newEmail = prompt("Enter employee email:", employee.email);
                if (newEmail === null) return;

                const newDepartment = prompt("Enter department:", employee.department);
                if (newDepartment === null) return;

                const newJobTitle = prompt("Enter job title:", employee.job_title);
                if (newJobTitle === null) return;

                const newSalary = prompt("Enter salary:", employee.salary);
                if (newSalary === null) return;

                try {
                    const updateResponse = await fetch(
                      `${API_URL}/${employee.id}`,
                        {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                name: newName,
                                email: newEmail,
                                department: newDepartment,
                                jobTitle: newJobTitle,
                                salary: newSalary
                            })
                        }
                    );

                    const result = await updateResponse.json();

                    if (!updateResponse.ok) {
                        throw new Error(result.message);
                    }

                    alert("Employee updated successfully!");
                    await loadEmployees();

                } catch (error) {
                    console.error(error);
                    alert("Error updating employee: " + error.message);
                }
            });

            // Create Delete button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async function() {
                if (!confirm("Are you sure you want to delete this employee?")) {
                    return;
                }

                try {
                    const deleteResponse = await fetch(
                        `${API_URL}/${employee.id}`,
                        { method: "DELETE" }
                    );

                    const result = await deleteResponse.json();

                    if (!deleteResponse.ok) {
                        throw new Error(result.message);
                    }

                    alert("Employee deleted successfully!");
                    await loadEmployees();

                } catch (error) {
                    console.error(error);
                    alert("Error deleting employee: " + error.message);
                }
            });

            actionCell.appendChild(deleteButton);
        });

    } catch (error) {
        console.error("Error loading employees:", error);
    }
}

// Load employees when webpage opens
loadEmployees();

// Search employees while typing
document.getElementById("searchInput").addEventListener("input", loadEmployees);

// Filter employees by department
document.getElementById("departmentFilter").addEventListener("change", loadEmployees);