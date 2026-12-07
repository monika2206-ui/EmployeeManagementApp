const express = require('express');
const cors = require('cors');
const app = express();
const db = require('./db');
const PORT = process.env.PORT || 3000;
app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "https://monika2206-ui.github.io"
    ]
}));
//Allow backend to read json data
app.use(express.json());
app.use(cors({
    origin: 'http://127.0.0.1:5500'
}));
//GET API - Check if server is running
app.get("/", (req, res) => {
    res.send("Employee Management System Backend is running");
});
// GET API - Retrieve all employees from MySQL
app.get('/employees', async (req, res) => {
    try {
        const [employees] = await db.execute(
            'SELECT * FROM employees'
        );

        res.status(200).json(employees);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error retrieving employees"
        });
    }
});
//POST API - Save a new employee in MYSQL
app.post('/employees', async (req, res) => {
    try {
        const { id, name, email, department, jobTitle, salary } = req.body;
        // Validate required fields
if (
    id === undefined || id === null ||
    !name || !email || !department || !jobTitle ||
    salary === undefined || salary === null || salary === ""
) {
    return res.status(400).json({
        message: "All employee fields are required"
    });
}

// Validate email format
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailRegex.test(email)) {
    return res.status(400).json({
        message: "Please enter a valid email address"
    });
}

// Validate salary
if (Number(salary) <= 0 || !Number.isFinite(Number(salary))) {
    return res.status(400).json({
        message: "Salary must be a positive number"
    });
}
// Validate employee ID
if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({
        message: "Employee ID must be a positive whole number"
    });
}
// Check for duplicate employee ID
const [existingEmployee] = await db.execute(
    'SELECT id FROM employees WHERE id = ?',
    [id]
);

if (existingEmployee.length > 0) {
    return res.status(409).json({
        message: "Employee ID already exists"
    });
}
  const sql = `
    INSERT INTO employees
    (id, name, email, department, job_title, salary)
    VALUES (?, ?, ?, ?, ?, ?)
`; 
        await db.execute(sql, [id, name, email, department, jobTitle, salary]);
        res.status(201).json({ message: "Employee saved successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error saving employee" });
    }
});
// PUT API - Update an existing employee
app.put('/employees/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, department, jobTitle, salary } = req.body;
// Validate required fields
if (!name || !email || !department || !jobTitle ||
    salary === undefined || salary === null || salary === "") {
    return res.status(400).json({
        message: "All employee fields are required"
    });
}// Validate email format
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailRegex.test(email)) {
    return res.status(400).json({
        message: "Please enter a valid email address"
    });
}
// Validate salary
if (Number(salary) <= 0 || !Number.isFinite(Number(salary))) {
    return res.status(400).json({
        message: "Salary must be a positive number"
    });
}
        const sql = `
            UPDATE employees
            SET name = ?, email = ?, department = ?, job_title = ?, salary = ?
            WHERE id = ?
        `;

        const [result] = await db.execute(sql, [
            name,
            email,
            department,
            jobTitle,
            salary,
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee updated successfully!"
        });

    } catch (error) {
    console.error(error);

    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            message: "Employee ID already exists"
        });
    }

    res.status(500).json({
        message: "Error saving employee"
    });
}
});
// DELETE API - Delete an employee
app.delete('/employees/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.execute(
            'DELETE FROM employees WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee deleted successfully!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error deleting employee"
        });
    }
});
// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); 