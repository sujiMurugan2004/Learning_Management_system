
console.log("LearnHub Students Backend Connected!");

// ======================================
// API CONFIGURATION
// ======================================

const STUDENT_API = "http://127.0.0.1:8000/students/";

// ======================================
// DOM ELEMENTS
// ======================================

const studentModal = document.getElementById("studentModal");
const studentForm = document.getElementById("studentForm");
const studentTableBody = document.getElementById("studentTableBody");
const searchStudent = document.getElementById("searchStudent");

let students = [];

// ======================================
// HTML ESCAPE
// ======================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ======================================
// GET STUDENTS - BACKEND
// ======================================

async function loadStudents() {

    try {

        const response = await fetch(STUDENT_API);

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        students = await response.json();

        displayStudents(students);

    } catch (error) {

        console.error(error);

        studentTableBody.innerHTML =
            `<tr><td colspan="5">Unable to load students. Check backend connection.</td></tr>`;

    }
}

// ======================================
// DISPLAY STUDENTS
// ======================================

function displayStudents(data) {

    studentTableBody.innerHTML = "";

    const emptyMessage = document.getElementById("emptyMessage");

    if (data.length === 0) {

        emptyMessage.style.display = "block";

    } else {

        emptyMessage.style.display = "none";

    }

    data.forEach(student => {

        const row = document.createElement("tr");

        const initial = escapeHTML(student.name.charAt(0).toUpperCase());

        row.innerHTML = `

            <td>#${student.id}</td>

            <td>
                <div class="student-name-cell">
                    <div class="student-name-avatar purple">
                        ${initial}
                    </div>
                    ${escapeHTML(student.name)}
                </div>
            </td>

            <td>${escapeHTML(student.email)}</td>

            <td>${student.age}</td>

            <td>
                <div class="action-buttons">

                    <button class="edit-btn"
                        onclick="editStudent(${student.id})"
                        title="Edit">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                </div>
            </td>

        `;

        studentTableBody.appendChild(row);

    });

    document.getElementById("studentCount").textContent =
        students.length;

}

// ======================================
// OPEN ADD STUDENT MODAL
// ======================================

document.getElementById("addStudentBtn")
.addEventListener("click", function() {

    studentForm.reset();

    document.getElementById("editStudentId").value = "";

    document.getElementById("modalTitle").textContent =
        "Add New Student";

    studentModal.classList.add("show");

});

// ======================================
// CLOSE MODAL
// ======================================

function closeStudentModal() {

    studentModal.classList.remove("show");

    studentForm.reset();

}

document.getElementById("closeModal")
.addEventListener("click", closeStudentModal);

document.getElementById("cancelBtn")
.addEventListener("click", closeStudentModal);

studentModal.addEventListener("click", function(event) {

    if (event.target === studentModal) {
        closeStudentModal();
    }

});

// ======================================
// ADD / UPDATE STUDENT
// ======================================

studentForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const id = document.getElementById("editStudentId").value;

    const name = document.getElementById("studentName").value.trim();

    const email = document.getElementById("studentEmail").value.trim();

    const age = Number(document.getElementById("studentAge").value);

    const studentData = {
        name: name,
        email: email,
        age: age
    };

    try {

        const url = id
            ? STUDENT_API + id
            : STUDENT_API;

        const method = id ? "PUT" : "POST";

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(studentData)

        });

        if (!response.ok) {

            const errorData = await response.json();

            throw new Error(
                errorData.detail
                    ? JSON.stringify(errorData.detail)
                    : "Unable to save student"
            );

        }

        alert(
            id
                ? "Student updated successfully!"
                : "Student added successfully!"
        );

        closeStudentModal();

        await loadStudents();

    } catch (error) {

        console.error(error);

        alert("Error: " + error.message);

    }

});

// ======================================
// EDIT STUDENT
// ======================================

function editStudent(id) {

    const student = students.find(s => s.id === id);

    if (!student) return;

    document.getElementById("editStudentId").value = student.id;

    document.getElementById("studentName").value = student.name;

    document.getElementById("studentEmail").value = student.email;

    document.getElementById("studentAge").value = student.age;

    document.getElementById("modalTitle").textContent =
        "Edit Student";

    studentModal.classList.add("show");

}

// ======================================
// SEARCH STUDENTS
// ======================================

searchStudent.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase().trim();

    const filteredStudents = students.filter(student =>

        student.name.toLowerCase().includes(searchValue) ||

        student.email.toLowerCase().includes(searchValue)

    );

    displayStudents(filteredStudents);

});

// ======================================
// INITIALIZE
// ======================================

loadStudents();
