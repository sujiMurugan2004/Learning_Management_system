
console.log("LearnHub Dashboard Connected!");

// ==============================
// API CONFIGURATION
// ==============================

const API_URL = "http://127.0.0.1:8000";

const STUDENT_API = `${API_URL}/students/`;
const COURSE_API = `${API_URL}/courses/`;
const ENROLLMENT_API = `${API_URL}/enrollments/`;


// ==============================
// FETCH API DATA
// ==============================

async function fetchData(url) {

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
    }

    const result = await response.json();

    // Support array or common response wrappers
    if (Array.isArray(result)) {
        return result;
    }

    return result.data || result.items || result.results || [];
}


// ==============================
// DASHBOARD STATISTICS
// ==============================

async function loadDashboard() {

    try {

        const [students, courses, enrollments] =
            await Promise.all([
                fetchData(STUDENT_API),
                fetchData(COURSE_API),
                fetchData(ENROLLMENT_API)
            ]);

        // Total Students
        document.getElementById("totalStudents").textContent =
            students.length;

        // Total Courses
        document.getElementById("totalCourses").textContent =
            courses.length;

        // Total Enrollments
        document.getElementById("totalEnrollments").textContent =
            enrollments.length;


        // Active Learners
        const activeStudents = new Set();

        enrollments.forEach(item => {

            const status = String(
                item.status || item.enrollment_status || "active"
            ).toLowerCase();

            if (
                ["cancelled", "canceled", "inactive"].includes(status)
            ) {
                return;
            }

            const studentId =
                item.student_id ??
                item.studentId ??
                item.student?.id ??
                item.student_email ??
                item.student?.email;

            if (studentId !== undefined && studentId !== null) {
                activeStudents.add(String(studentId));
            }

        });

        document.getElementById("activeLearners").textContent =
            activeStudents.size;


        // Recent Students
        loadRecentStudents(students);

        console.log("Dashboard data loaded successfully!");

    } catch (error) {

        console.error("Dashboard API Error:", error);

        document.getElementById("totalStudents").textContent = "Error";
        document.getElementById("totalCourses").textContent = "Error";
        document.getElementById("totalEnrollments").textContent = "Error";
        document.getElementById("activeLearners").textContent = "Error";

        const table = document.getElementById("recentStudents");

        if (table) {
            table.innerHTML = `
                <tr>
                    <td colspan="3" style="text-align:center;">
                        Unable to load student data.
                    </td>
                </tr>
            `;
        }

    }

}


// ==============================
// RECENT STUDENTS
// ==============================

function loadRecentStudents(students) {

    const table = document.getElementById("recentStudents");

    table.innerHTML = "";

    const recentStudents = students.slice(-5).reverse();

    if (recentStudents.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="3" style="text-align:center;">
                    No students found.
                </td>
            </tr>
        `;

        return;
    }

    recentStudents.forEach(student => {

        const name =
            student.name ||
            student.student_name ||
            student.full_name ||
            student.studentName ||
            "Student";

        const email = student.email || student.student_email || "N/A";

        const status = student.status || "Registered";

        const initial = String(name).charAt(0).toUpperCase();

        const row = document.createElement("tr");

        const studentCell = document.createElement("td");

        const info = document.createElement("div");
        info.className = "student-info";

        const avatar = document.createElement("div");
        avatar.className = "student-avatar purple";
        avatar.textContent = initial;

        const nameText = document.createElement("span");
        nameText.textContent = name;

        info.appendChild(avatar);
        info.appendChild(nameText);
        studentCell.appendChild(info);

        const emailCell = document.createElement("td");
        emailCell.textContent = email;

        const statusCell = document.createElement("td");

        const statusLabel = document.createElement("span");
        statusLabel.className = "status active-status";
        statusLabel.textContent = status;

        statusCell.appendChild(statusLabel);

        row.appendChild(studentCell);
        row.appendChild(emailCell);
        row.appendChild(statusCell);

        table.appendChild(row);

    });

}


// ==============================
// INITIALIZE DASHBOARD
// ==============================

document.addEventListener("DOMContentLoaded", function () {

    loadDashboard();

});
