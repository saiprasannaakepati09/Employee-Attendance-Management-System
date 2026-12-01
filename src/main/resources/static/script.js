
async function loadDashboard() {
    try {
        // Get all employees
        const employeeResponse = await fetch("/api/employees");

        if (!employeeResponse.ok) {
            throw new Error("Failed to fetch employees");
        }

        const employees = await employeeResponse.json();

        // Populate employee dropdown with ACTIVE employees only
        const employeeSelect = document.getElementById("employeeSelect");

        employeeSelect.innerHTML =
            '<option value="">Choose an employee</option>';

        employees
            .filter(employee => employee.active !== false)
            .forEach(employee => {
                const option = document.createElement("option");

                option.value = employee.id;
                option.textContent = employee.name;

                employeeSelect.appendChild(option);
            });

        // Display total employees (active employees)
        const activeEmployees = employees.filter(
            employee => employee.active !== false
        );

        document.getElementById("totalEmployees").textContent =
            activeEmployees.length;

        // Display employee table
        const employeeTable = document.getElementById("employeeTable");

        employeeTable.innerHTML = "";

        employees.forEach(employee => {
            const row = document.createElement("tr");

            const isActive = employee.active !== false;

            const statusButton = isActive
                ? `<button onclick="toggleEmployeeStatus(${employee.id}, false)">
                       Deactivate
                   </button>`
                : `<button onclick="toggleEmployeeStatus(${employee.id}, true)">
                       Reactivate
                   </button>`;

            row.innerHTML = `
                <td>${employee.id}</td>
                <td>${employee.name}</td>
                <td>${employee.department}</td>
                <td>${employee.designation}</td>
                <td>${isActive ? "Active" : "Inactive"}</td>
                <td>
                    <button onclick="editEmployee(${employee.id})">
                        Edit
                    </button>
                    ${statusButton}
                </td>
            `;

            employeeTable.appendChild(row);
        });

        // Get today's date in local timezone
        const today = getTodayDate();

        // Get today's attendance
        const attendanceResponse = await fetch(
            `/api/attendance/date/${today}`
        );

        const attendanceRecords = await attendanceResponse.json();

        // Count present and absent employees
        const presentCount = attendanceRecords.filter(
            record => record.status === "PRESENT"
        ).length;

        const absentCount = attendanceRecords.filter(
            record => record.status === "ABSENT"
        ).length;

        document.getElementById("presentCount").textContent =
            presentCount;

        document.getElementById("absentCount").textContent =
            absentCount;

    } catch (error) {
        console.error("Error loading dashboard:", error);
    }
}


// Get today's date using local timezone
function getTodayDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Handle attendance form submission
document.getElementById("attendanceForm").addEventListener(
    "submit",
    async function(event) {
        event.preventDefault();

        const employeeId =
            document.getElementById("employeeSelect").value;

        const status =
            document.getElementById("attendanceStatus").value;

        const message =
            document.getElementById("attendanceMessage");

        if (!employeeId || !status) {
            message.textContent =
                "Please select an employee and attendance status.";

            message.style.color = "red";
            return;
        }

        try {
            const response = await fetch(
                `/api/attendance?employeeId=${employeeId}&status=${status}`,
                {
                    method: "POST"
                }
            );

            if (response.ok) {
                message.textContent =
                    "Attendance marked successfully!";

                message.style.color = "green";

                document.getElementById("attendanceForm").reset();

                await loadDashboard();
                await loadAttendanceRecords();
                await loadAttendanceReport();

            } else if (response.status === 409) {
                message.textContent =
                    "Attendance has already been marked today.";

                message.style.color = "red";

            } else {
                message.textContent =
                    "Could not mark attendance. Please check your input.";

                message.style.color = "red";
            }

        } catch (error) {
            message.textContent =
                "Unable to connect to the server.";

            message.style.color = "red";

            console.error(error);
        }
    }
);


let editingEmployeeId = null;


// Handle add and edit employee form submission
document.getElementById("employeeForm").addEventListener(
    "submit",
    async function(event) {
        event.preventDefault();

        const employee = {
            name: document.getElementById("employeeName").value,
            email: document.getElementById("employeeEmail").value,
            department: document.getElementById("employeeDepartment").value,
            designation: document.getElementById("employeeDesignation").value
        };

        const message = document.getElementById("employeeMessage");

        // Choose POST for adding or PUT for updating
        const url = editingEmployeeId
            ? `/api/employees/${editingEmployeeId}`
            : "/api/employees";

        const method = editingEmployeeId ? "PUT" : "POST";

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(employee)
            });

            if (response.ok) {
                message.textContent = editingEmployeeId
                    ? "Employee updated successfully!"
                    : "Employee added successfully!";

                message.style.color = "green";

                document.getElementById("employeeForm").reset();

                editingEmployeeId = null;

                await loadDashboard();
                await loadAttendanceReport();

            } else {
                message.textContent =
                    "Could not save employee details.";

                message.style.color = "red";
            }

        } catch (error) {
            message.textContent =
                "Unable to connect to the server.";

            message.style.color = "red";

            console.error(error);
        }
    }
);


// Load attendance records for selected date
async function loadAttendanceRecords() {
    const dateFilter =
        document.getElementById("attendanceDateFilter");

    const attendanceTable =
        document.getElementById("attendanceTable");

    if (!dateFilter.value) {
        dateFilter.value = getTodayDate();
    }

    const date = dateFilter.value;

    attendanceTable.innerHTML = "";

    try {
        const response = await fetch(
            `/api/attendance/date/${date}`
        );

        if (!response.ok) {
            throw new Error("Failed to fetch attendance records");
        }

        const records = await response.json();

        records.forEach(record => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${record.employee.name}</td>
                <td>${record.attendanceDate}</td>
                <td>
                    <span class="status-badge ${record.status.toLowerCase()}">
                        ${record.status}
                    </span>
                </td>
            `;

            attendanceTable.appendChild(row);
        });

        if (records.length === 0) {
            attendanceTable.innerHTML = `
                <tr>
                    <td colspan="3">No attendance records found.</td>
                </tr>
            `;
        }

    } catch (error) {
        console.error("Error loading attendance records:", error);

        attendanceTable.innerHTML = `
            <tr>
                <td colspan="3">Unable to load attendance records.</td>
            </tr>
        `;
    }
}


// Load employee attendance report for selected date
async function loadAttendanceReport() {
    const reportTable =
        document.getElementById("attendanceReportTable");

    const dateFilter =
        document.getElementById("attendanceDateFilter");

    reportTable.innerHTML = "";

    if (!dateFilter.value) {
        dateFilter.value = getTodayDate();
    }

    const date = dateFilter.value;

    try {
        // Get all employees, including inactive employees
        const employeeResponse = await fetch("/api/employees");

        if (!employeeResponse.ok) {
            throw new Error("Failed to fetch employees");
        }

        const employees = await employeeResponse.json();

        // Get attendance for selected date
        const attendanceResponse = await fetch(
            `/api/attendance/date/${date}`
        );

        if (!attendanceResponse.ok) {
            throw new Error("Failed to fetch attendance data");
        }

        const records = await attendanceResponse.json();

        const employeeReport = {};

        // Initialize report for every employee
        employees.forEach(employee => {
            employeeReport[employee.id] = {
                name: employee.name,
                present: 0,
                absent: 0,
                late: 0
            };
        });

        // Count attendance status
        records.forEach(record => {
            const employeeId = record.employee.id;

            if (!employeeReport[employeeId]) {
                return;
            }

            if (record.status === "PRESENT") {
                employeeReport[employeeId].present++;

            } else if (record.status === "ABSENT") {
                employeeReport[employeeId].absent++;

            } else if (record.status === "LATE") {
                employeeReport[employeeId].late++;
            }
        });

        // Display report, including inactive employees
        Object.values(employeeReport).forEach(employee => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${employee.name}</td>
                <td>${employee.present}</td>
                <td>${employee.absent}</td>
                <td>${employee.late}</td>
            `;

            reportTable.appendChild(row);
        });

        if (employees.length === 0) {
            reportTable.innerHTML = `
                <tr>
                    <td colspan="4">No employees found.</td>
                </tr>
            `;
        }

    } catch (error) {
        console.error("Error loading attendance report:", error);

        reportTable.innerHTML = `
            <tr>
                <td colspan="4">Unable to load attendance report.</td>
            </tr>
        `;
    }
}


// Handle attendance date filter
document.getElementById("filterAttendanceBtn").addEventListener(
    "click",
    async function() {
        await loadAttendanceRecords();
        await loadAttendanceReport();
    }
);


// Load dashboard and attendance sections when page opens
loadDashboard();
loadAttendanceRecords();
loadAttendanceReport();


// Load employee details into the form for editing
async function editEmployee(employeeId) {
    try {
        const response = await fetch(`/api/employees/${employeeId}`);

        if (!response.ok) {
            alert("Could not load employee details.");
            return;
        }

        const employee = await response.json();

        editingEmployeeId = employeeId;

        document.getElementById("employeeName").value =
            employee.name;

        document.getElementById("employeeEmail").value =
            employee.email;

        document.getElementById("employeeDepartment").value =
            employee.department;

        document.getElementById("employeeDesignation").value =
            employee.designation;

    } catch (error) {
        console.error("Error loading employee:", error);

        alert("Unable to connect to the server.");
    }
}


// Deactivate or reactivate employee
async function toggleEmployeeStatus(employeeId, activate) {
    const action = activate ? "reactivate" : "deactivate";

    const confirmation = confirm(
        `Are you sure you want to ${action} this employee?`
    );

    if (!confirmation) {
        return;
    }

    try {
        const response = await fetch(
            `/api/employees/${employeeId}/${action}`,
            {
                method: "PATCH"
            }
        );

        if (response.ok) {
            alert(
                activate
                    ? "Employee reactivated successfully!"
                    : "Employee deactivated successfully!"
            );

            await loadDashboard();
            await loadAttendanceRecords();
            await loadAttendanceReport();

        } else {
            alert("Could not update employee status.");
        }

    } catch (error) {
        console.error("Error updating employee status:", error);

        alert("Unable to connect to the server.");
    }
}
