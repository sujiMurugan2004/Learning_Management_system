
// =================================
// LEARNHUB PROGRESS PAGE
// DATABASE CONNECTED
// =================================

console.log("LearnHub Progress Page Loaded!");

const API_URL = "http://127.0.0.1:8000";

// =================================
// GET PROGRESS STATUS
// =================================

function getProgressStatus(value) {

    if (value >= 100) {
        return {
            text: "Completed",
            className: "completed-status"
        };
    }

    if (value > 0) {
        return {
            text: "In Progress",
            className: "ongoing-status"
        };
    }

    return {
        text: "Pending",
        className: "pending-status"
    };
}

// =================================
// LOAD PROGRESS FROM BACKEND
// =================================

async function loadProgress() {

    const table = document.getElementById("progressTable");

    table.innerHTML = `
        <tr>
            <td colspan="4" class="empty-message">
                Loading progress...
            </td>
        </tr>
    `;

    try {

        // Fetch students from database
        const studentResponse = await fetch(`${API_URL}/students/`);

        if (!studentResponse.ok) {
            throw new Error("Unable to fetch students");
        }

        const students = await studentResponse.json();

        // Fetch courses from database
        const courseResponse = await fetch(`${API_URL}/courses/`);

        if (!courseResponse.ok) {
            throw new Error("Unable to fetch courses");
        }

        const courses = await courseResponse.json();

        // Fetch progress records from backend
        const progressResponse = await fetch(`${API_URL}/progress/`);

        if (!progressResponse.ok) {
            throw new Error("Unable to fetch progress records");
        }

        const progressData = await progressResponse.json();

        let completed = 0;
        let ongoing = 0;
        let pending = 0;

        table.innerHTML = "";

        if (!Array.isArray(progressData) || progressData.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="4" class="empty-message">
                        No progress records available.
                    </td>
                </tr>
            `;

        } else {

            progressData.forEach(item => {

                const student = students.find(
                    s => s.id === item.student_id
                );

                const course = courses.find(
                    c => c.id === item.course_id
                );

                const studentName = student
                    ? student.name
                    : "Unknown Student";

                const courseName = course
                    ? course.name
                    : "Unknown Course";

                const percentage = Math.min(
                    100,
                    Math.max(0, Number(item.progress) || 0)
                );

                const status = getProgressStatus(percentage);

                if (percentage >= 100) {
                    completed++;
                } else if (percentage > 0) {
                    ongoing++;
                } else {
                    pending++;
                }

                const row = document.createElement("tr");

                const studentCell = document.createElement("td");

                const studentInfo = document.createElement("div");
                studentInfo.className = "student-info";

                const avatar = document.createElement("div");
                avatar.className = "student-avatar purple";
                avatar.textContent = studentName.charAt(0).toUpperCase();

                const name = document.createElement("span");
                name.textContent = studentName;

                studentInfo.append(avatar, name);
                studentCell.appendChild(studentInfo);

                const courseCell = document.createElement("td");
                courseCell.textContent = courseName;

                const progressCell = document.createElement("td");

                const progressContainer = document.createElement("div");
                progressContainer.className = "progress-container";

                const progressBar = document.createElement("div");
                progressBar.className = "progress-bar";

                const progressFill = document.createElement("div");
                progressFill.className = "progress-fill";
                progressFill.style.width = `${percentage}%`;

                progressBar.appendChild(progressFill);

                const progressText = document.createElement("span");
                progressText.className = "progress-text";
                progressText.textContent = `${percentage}%`;

                progressContainer.append(progressBar, progressText);
                progressCell.appendChild(progressContainer);

                const statusCell = document.createElement("td");

                const statusBadge = document.createElement("span");
                statusBadge.className = `status ${status.className}`;
                statusBadge.textContent = status.text;

                statusCell.appendChild(statusBadge);

                row.append(
                    studentCell,
                    courseCell,
                    progressCell,
                    statusCell
                );

                table.appendChild(row);

            });

        }

        // UPDATE STATISTICS

        document.getElementById("totalProgress").textContent =
            progressData.length;

        document.getElementById("completedCourses").textContent =
            completed;

        document.getElementById("inProgress").textContent =
            ongoing;

        document.getElementById("pendingProgress").textContent =
            pending;

        console.log("Progress loaded successfully!");

    } catch (error) {

        console.error("Progress Error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">
                    Unable to load progress. Check backend API.
                </td>
            </tr>
        `;

    }

}

// =================================
// INITIALIZE PAGE
// =================================

document.addEventListener("DOMContentLoaded", loadProgress);
