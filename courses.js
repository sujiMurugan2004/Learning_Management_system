
console.log("LearnHub Courses Page Loaded");

// =================================
// BACKEND CONFIGURATION
// =================================

const API_URL = "http://127.0.0.1:8000";

let courses = [];

// =================================
// HTML SECURITY
// =================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// =================================
// LOAD COURSES FROM DATABASE
// =================================

async function loadCourses() {

    const tableBody = document.getElementById("coursesTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="7" class="empty-row">Loading courses...</td>
        </tr>
    `;

    try {

        const response = await fetch(`${API_URL}/courses/`);

        if (!response.ok) {
            throw new Error("Failed to load courses");
        }

        courses = await response.json();

        displayCourses(courses);

    } catch (error) {

        console.error("Courses Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-row">
                    Unable to load courses. Check backend connection.
                </td>
            </tr>
        `;

        updateStatistics();

    }
}

// =================================
// DISPLAY COURSES
// =================================

function displayCourses(data = courses) {

    const tableBody = document.getElementById("coursesTableBody");

    if (!data.length) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-row">
                    No courses found
                </td>
            </tr>
        `;

        updateStatistics();
        return;
    }

    tableBody.innerHTML = data.map(course => {

        const status = course.status || "Active";

        return `
            <tr>
                <td>${course.id}</td>

                <td class="course-name">
                    ${escapeHTML(course.name)}
                </td>

                <td>${escapeHTML(course.category)}</td>

                <td>${escapeHTML(course.duration)}</td>

                <td>₹${Number(course.price || 0).toLocaleString("en-IN")}</td>

                <td>
                    <span class="status-badge ${escapeHTML(status.toLowerCase())}">
                        ${escapeHTML(status)}
                    </span>
                </td>

                <td>
                    <button
                        class="action-btn edit-btn"
                        onclick="editCourse(${course.id})"
                        title="Edit Course">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    updateStatistics();
}

// =================================
// UPDATE STATISTICS
// =================================

function updateStatistics() {

    document.getElementById("totalCourses").textContent =
        courses.length;

    document.getElementById("activeCourses").textContent =
        courses.filter(course =>
            (course.status || "Active") === "Active"
        ).length;

    document.getElementById("inactiveCourses").textContent =
        courses.filter(course =>
            course.status === "Inactive"
        ).length;
}

// =================================
// OPEN COURSE MODAL
// =================================

function openCourseModal() {

    document.getElementById("courseForm").reset();

    document.getElementById("courseId").value = "";

    document.getElementById("modalTitle").textContent =
        "Add New Course";

    document.getElementById("courseModal").style.display = "flex";
}

// =================================
// CLOSE COURSE MODAL
// =================================

function closeCourseModal() {

    document.getElementById("courseModal").style.display = "none";
}

// =================================
// ADD / UPDATE COURSE
// =================================

document.getElementById("courseForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const id = document.getElementById("courseId").value;

    const courseData = {
        name: document.getElementById("courseName").value.trim(),
        category: document.getElementById("courseCategory").value,
        duration: document.getElementById("courseDuration").value.trim(),
        price: Number(document.getElementById("coursePrice").value),
        status: document.getElementById("courseStatus").value
    };

    if (
        !courseData.name ||
        !courseData.category ||
        !courseData.duration ||
        !Number.isFinite(courseData.price) ||
        courseData.price < 0
    ) {
        alert("Please enter valid course details.");
        return;
    }

    try {

        const url = id
            ? `${API_URL}/courses/${id}`
            : `${API_URL}/courses/`;

        const method = id ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(courseData)
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error);
        }

        alert(id
            ? "Course updated successfully!"
            : "Course added successfully!"
        );

        await loadCourses();

        filterCourses();

        closeCourseModal();

    } catch (error) {

        console.error("Course Save Error:", error);

        alert("Unable to save course. Check backend API.");

    }

});

// =================================
// EDIT COURSE
// =================================

function editCourse(id) {

    const course = courses.find(item => item.id === id);

    if (!course) return;

    document.getElementById("courseId").value = course.id;

    document.getElementById("courseName").value = course.name;

    document.getElementById("courseCategory").value = course.category;

    document.getElementById("courseDuration").value = course.duration;

    document.getElementById("coursePrice").value = course.price;

    document.getElementById("courseStatus").value = course.status || "Active";

    document.getElementById("modalTitle").textContent = "Edit Course";

    document.getElementById("courseModal").style.display = "flex";
}

// =================================
// SEARCH AND FILTER
// =================================

function filterCourses() {

    const searchValue = document.getElementById("searchCourse")
        .value.toLowerCase();

    const statusValue = document.getElementById("statusFilter").value;

    const filteredCourses = courses.filter(course => {

        const matchesSearch =
            (course.name || "").toLowerCase().includes(searchValue) ||
            (course.category || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            statusValue === "All" ||
            (course.status || "Active") === statusValue;

        return matchesSearch && matchesStatus;

    });

    displayCourses(filteredCourses);
}

// =================================
// INITIALIZE PAGE
// =================================

document.addEventListener("DOMContentLoaded", loadCourses);
