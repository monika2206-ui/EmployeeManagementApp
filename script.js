const form = document.getElementById("employeeForm");

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const id = document.getElementById("employeeId").value;
    const name = document.getElementById("employeeName").value;
    const email = document.getElementById("employeeEmail").value;
    const department = document.getElementById("department").value;
    const jobTitle = document.getElementById("jobTitle").value;
    const salary = document.getElementById("salary").value;

    const table = document.getElementById("employeeTable");

    const row = table.insertRow();

    row.insertCell(0).textContent = id;
    row.insertCell(1).textContent = name;
    row.insertCell(2).textContent = email;
    row.insertCell(3).textContent = department;
    row.insertCell(4).textContent = jobTitle;
    row.insertCell(5).textContent = salary;

    const actionCell = row.insertCell(6);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.onclick = function() {
        row.remove();
    };

    actionCell.appendChild(deleteButton);

    form.reset();

    alert("Employee added successfully!");

});