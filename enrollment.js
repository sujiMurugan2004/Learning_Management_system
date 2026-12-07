
// =================================
// BACKEND API URL
// =================================

const API_URL = "http://127.0.0.1:8000/enrollments/";


// =================================
// SHOW / HIDE ENROLLMENT FORM
// =================================

function showEnrollmentForm() {

    const form = document.getElementById("enrollmentForm");

    form.style.display =
        form.style.display === "none" ? "block" : "none";

}


// =================================
// GET - LOAD ALL ENROLLMENTS
// =================================

async function loadEnrollments() {

    const tableBody =
        document.getElementById("enrollmentTableBody");

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load enrollment data");
        }

        const enrollments = await response.json();

        console.log("Enrollment Data:", enrollments);

        displayEnrollments(enrollments);

        updateStatistics(enrollments);

    }

    catch (error) {

        console.error("GET Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    Unable to load enrollments.
                    Please check backend connection.
                </td>
            </tr>
        `;

    }

}


// =================================
// DISPLAY ENROLLMENT DATA
// =================================

function displayEnrollments(enrollments) {

    const tableBody =
        document.getElementById("enrollmentTableBody");

    tableBody.innerHTML = "";

    if (!Array.isArray(enrollments) || enrollments.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No enrollments found</td>
            </tr>
        `;

        return;

    }


    enrollments.forEach(enrollment => {

        const row = document.createElement("tr");

        const values = [
            enrollment.id,
            enrollment.student_id,
            enrollment.student_name,
            enrollment.course_id,
            enrollment.course_name,
            enrollment.status
        ];


        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "-";

            row.appendChild(cell);

        });


        tableBody.appendChild(row);

    });

}


// =================================
// UPDATE STATISTICS
// =================================

function updateStatistics(enrollments) {

    const total = enrollments.length;

    const active = enrollments.filter(enrollment =>
        enrollment.status?.toLowerCase() === "active"
    ).length;

    const pending = enrollments.filter(enrollment =>
        enrollment.status?.toLowerCase() === "pending"
    ).length;


    document.getElementById("totalEnrollments").textContent =
        total;

    document.getElementById("activeEnrollments").textContent =
        active;

    document.getElementById("pendingEnrollments").textContent =
        pending;

}


// =================================
// POST - ADD NEW ENROLLMENT
// =================================

document.getElementById("addEnrollmentForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();


    const enrollmentData = {

        student_id: Number(
            document.getElementById("studentId").value
        ),

        course_id: Number(
            document.getElementById("courseId").value
        ),

        enrollment_status:
            document.getElementById("enrollmentStatus").value

    };


    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(enrollmentData)

        });


        const result = await response.json();


        if (!response.ok) {

            throw new Error(
                result.detail || "Enrollment creation failed"
            );

        }


        alert("Enrollment Added Successfully!");


        document.getElementById("addEnrollmentForm").reset();

        document.getElementById("enrollmentForm").style.display =
            "none";


        // Refresh table after adding data
        await loadEnrollments();

    }

    catch (error) {

        console.error("POST Error:", error);

        alert(error.message);

    }

});


// =================================
// SEARCH ENROLLMENTS
// =================================

document.getElementById("searchEnrollment")
.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase();

    const rows = document.querySelectorAll(
        "#enrollmentTableBody tr"
    );


    rows.forEach(row => {

        const rowText = row.textContent.toLowerCase();

        row.style.display =
            rowText.includes(searchValue) ? "" : "none";

    });

});


// =================================
// PAGE LOAD
// =================================

document.addEventListener("DOMContentLoaded", function() {

    loadEnrollments();

});
