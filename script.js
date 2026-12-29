
let students = JSON.parse(localStorage.getItem("students")) || [];

let attendance = JSON.parse(
    localStorage.getItem("attendance")
) || {};

let dateInput = document.getElementById("attendanceDate");

// SET TODAY'S DATE
let today = new Date();
let localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.value = localToday;

// SAVE DATA
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

// ADD STUDENT
function addStudent() {
    let input = document.getElementById("studentName");
    let name = input.value.trim();

    if (name === "") {
        alert("Please enter student name!");
        return;
    }

    students.push({
        id: Date.now() + Math.random(),
        name: name
    });

    saveData();
    input.value = "";
    displayStudents();
}

// GET SELECTED DATE ATTENDANCE
function getStatus(studentId) {
    let date = dateInput.value;

    if (!attendance[date]) {
        attendance[date] = {};
    }

    return attendance[date][studentId] || "";
}

// DISPLAY STUDENTS
function displayStudents() {
    let list = document.getElementById("studentList");
    list.innerHTML = "";

    students.forEach(function(student) {
        let status = getStatus(student.id);

        let presentButton = `
            <button class="status-box present ${status === "present" ? "active" : ""}"
            onclick="markAttendance('${student.id}', 'present')">
            ${status === "present" ? "✓" : ""}
            </button>
        `;

        let absentButton = `
            <button class="status-box absent ${status === "absent" ? "active" : ""}"
            onclick="markAttendance('${student.id}', 'absent')">
            ${status === "absent" ? "✓" : ""}
            </button>
        `;

        let percentage = calculatePercentage(student.id);

        list.innerHTML += `
            <tr>
                <td>${escapeHTML(student.name)}</td>
                <td>${presentButton}</td>
                <td>${absentButton}</td>
                <td>${percentage}%</td>
                <td>
                    <button class="delete-btn"
                    onclick="deleteStudent('${student.id}')">
                    Delete
                    </button>
                </td>
            </tr>
        `;
    });

    updateDashboard();
}

// MARK ATTENDANCE
function markAttendance(studentId, status) {
    let date = dateInput.value;

    if (!date) {
        alert("Please select a date!");
        return;
    }

    if (!attendance[date]) {
        attendance[date] = {};
    }

    attendance[date][studentId] = status;

    saveData();
    displayStudents();
}

// CALCULATE ATTENDANCE PERCENTAGE
function calculatePercentage(studentId) {
    let total = 0;
    let present = 0;

    Object.keys(attendance).forEach(function(date) {
        let status = attendance[date][studentId];

        if (status === "present" || status === "absent") {
            total++;

            if (status === "present") {
                present++;
            }
        }
    });

    if (total === 0) {
        return 0;
    }

    return ((present / total) * 100).toFixed(1);
}

// DELETE STUDENT
function deleteStudent(studentId) {
    let answer = confirm("Do you want to delete this student?");

    if (answer) {
        students = students.filter(
            student => String(student.id) !== String(studentId)
        );

        Object.keys(attendance).forEach(function(date) {
            delete attendance[date][studentId];
        });

        saveData();
        displayStudents();
    }
}

// UPDATE DASHBOARD
function updateDashboard() {
    let date = dateInput.value;
    let todayAttendance = attendance[date] || {};

    let present = 0;
    let absent = 0;

    students.forEach(function(student) {
        if (todayAttendance[student.id] === "present") {
            present++;
        }

        if (todayAttendance[student.id] === "absent") {
            absent++;
        }
    });

    document.getElementById("totalStudents").innerText =
        students.length;

    document.getElementById("presentStudents").innerText =
        present;

    document.getElementById("absentStudents").innerText =
        absent;
}

// PREVENT HTML INPUT
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}

// CHANGE DATE
dateInput.addEventListener("change", function() {
    displayStudents();
});

// LOAD SAVED DATA
displayStudents();
