// Use a new localStorage key to avoid conflicts with old bad data structures
let students = JSON.parse(localStorage.getItem("edu_manage_students") || "[]");

// Security: HTML element creation pattern to prevent XSS
function createTableCell(content, isHTML = false) {
    const td = document.createElement('td');
    if (isHTML) {
        td.innerHTML = content;
    } else {
        td.textContent = content;
    }
    return td;
}

function checkAuth() {
    if (sessionStorage.getItem('isAuthenticated') === 'true') {
        const username = sessionStorage.getItem('currentUser') || 'User';
        document.getElementById('current-username').textContent = username;
        document.getElementById('current-user-initial').textContent = username.charAt(0).toUpperCase();

        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('dashboard-screen').classList.remove('hidden');
        renderTable();
    } else {
        document.getElementById('login-screen').classList.remove('hidden');
        document.getElementById('dashboard-screen').classList.add('hidden');
    }
}

function handleLogin(e) {
    e.preventDefault();
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value;

    if (user.length > 0) {
        sessionStorage.setItem('isAuthenticated', 'true');
        sessionStorage.setItem('currentUser', user);
        document.getElementById('login-error').style.display = 'none';
        checkAuth();
    } else {
        document.getElementById('login-error').style.display = 'block';
        document.getElementById('login-error').textContent = 'Please enter a username.';
    }
}

function handleLogout() {
    sessionStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('currentUser');
    document.getElementById('login-form').reset();
    checkAuth();
}

// Student Management
function renderTable() {
    const tbody = document.getElementById('student-tbody');
    tbody.innerHTML = ''; // Clear existing

    if (students.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted); padding: 40px;">No students found. Add one to get started.</td></tr>`;
        return;
    }

    students.forEach((student) => {
        const tr = document.createElement('tr');

        // Roll No
        const tdRoll = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = student.roll;
        tdRoll.appendChild(badge);

        // Name
        const tdName = document.createElement('td');
        tdName.style.fontWeight = '500';
        tdName.textContent = student.name;

        // Course
        const tdCourse = document.createElement('td');
        tdCourse.textContent = student.course;

        // Actions
        const tdActions = document.createElement('td');
        tdActions.className = 'action-btns';

        const editBtn = document.createElement('button');
        editBtn.className = 'btn btn-edit';
        editBtn.textContent = 'Edit';
        editBtn.onclick = () => editStudent(student.id);

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-danger';
        deleteBtn.textContent = 'Delete';
        deleteBtn.onclick = () => deleteStudent(student.id);

        tdActions.appendChild(editBtn);
        tdActions.appendChild(deleteBtn);

        tr.appendChild(tdRoll);
        tr.appendChild(tdName);
        tr.appendChild(tdCourse);
        tr.appendChild(tdActions);

        tbody.appendChild(tr);
    });
}

function addOrUpdateStudent(e) {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const roll = document.getElementById('roll').value.trim();
    const course = document.getElementById('course').value.trim();
    const editId = document.getElementById('edit-id').value;

    // Validation for alphanumeric roll number
    if (!/^[a-zA-Z0-9-]+$/.test(roll)) {
        alert("Roll number can only contain letters, numbers, and hyphens.");
        return;
    }

    // Check duplicate roll (excluding current edit)
    const exists = students.some(s => s.roll.toLowerCase() === roll.toLowerCase() && s.id !== editId);
    if (exists) {
        alert("This Roll Number is already registered to another student.");
        return;
    }

    if (editId) {
        // Update existing
        const index = students.findIndex(s => s.id === editId);
        if (index !== -1) {
            students[index] = { id: editId, name, roll, course };
        }
        cancelEdit(); // Reset form state
    } else {
        // Add new
        const newStudent = {
            id: Date.now().toString(),
            name,
            roll,
            course
        };
        students.push(newStudent);
        document.getElementById('student-form').reset();
    }

    localStorage.setItem("edu_manage_students", JSON.stringify(students));
    renderTable();
}

function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    document.getElementById('name').value = student.name;
    document.getElementById('roll').value = student.roll;
    document.getElementById('course').value = student.course;
    document.getElementById('edit-id').value = student.id;

    document.getElementById('form-title').textContent = "Edit Student";
    document.getElementById('submit-btn').textContent = "Update Student";
    document.getElementById('cancel-btn').classList.remove('hidden');
}

function cancelEdit() {
    document.getElementById('student-form').reset();
    document.getElementById('edit-id').value = "";
    document.getElementById('form-title').textContent = "Add New Student";
    document.getElementById('submit-btn').textContent = "Save Student";
    document.getElementById('cancel-btn').classList.add('hidden');
}

function deleteStudent(id) {
    if (confirm("Are you sure you want to remove this student from the directory?")) {
        students = students.filter(s => s.id !== id);
        localStorage.setItem("edu_manage_students", JSON.stringify(students));
        renderTable();

        // If the deleted student was being edited, clear the form
        if (document.getElementById('edit-id').value === id) {
            cancelEdit();
        }
    }
}

// Initialize App
checkAuth();