
let users = JSON.parse(localStorage.getItem('users')) || [
    { id: 1, name: 'Ahmad', email: 'ahmad@gmail.com', phone: '123-456-7890', role: 'Admin', status: 'Active' },
    { id: 2, name: 'Awais', email: 'awais2@gmail.com', phone: '234-567-8901', role: 'User', status: 'Active' },
    { id: 3, name: 'Saad', email: 'saad4@gmail.com', phone: '345-678-9012', role: 'User', status: 'Inactive' },
    { id: 4, name: 'Ali', email: 'ali@gmail.com', phone: '456-789-0123', role: 'Manager', status: 'Active' }
];


let selectedUsers = [];



function saveToLocalStorage() {
    localStorage.setItem('users', JSON.stringify(users));
}


function renderUsers() {
    const tbody = document.getElementById('userTable');
    tbody.innerHTML = ''; 

    users.forEach(user => {
        
        const roleClass = user.role === 'Admin' ? 'role-admin' : 
                         user.role === 'Manager' ? 'role-manager' : 'role-user';
        
      
        const statusClass = user.status === 'Active' ? 'status-active' : 'status-inactive';

        const row = `
            <tr>
                <td>
                    <input type="checkbox" class="checkbox user-checkbox" value="${user.id}" onchange="updateSelection()">
                </td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.phone}</td>
                <td><span class="role-badge ${roleClass}">${user.role}</span></td>
                <td><span class="status-badge ${statusClass}">${user.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="icon-btn edit-btn" onclick="editUser(${user.id})">✏️ Edit</button>
                        <button class="icon-btn delete-btn" onclick="deleteUser(${user.id})">🗑️ Delete</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });


    updateStats();
}





function toggleAddForm() {
    const form = document.getElementById('addForm');
    form.classList.toggle('active');
    

    if (!form.classList.contains('active')) {
        clearAddForm();
    }
}

function clearAddForm() {
    document.getElementById('addName').value = '';
    document.getElementById('addEmail').value = '';
    document.getElementById('addPhone').value = '';
    document.getElementById('addRole').value = 'User';
    document.getElementById('addStatus').value = 'Active';
}


function addUser() {
 
    const name = document.getElementById('addName').value.trim();
    const email = document.getElementById('addEmail').value.trim();
    const phone = document.getElementById('addPhone').value.trim();
    const role = document.getElementById('addRole').value;
    const status = document.getElementById('addStatus').value;

  
    if (!name || !email) {
        alert('Name and Email are required!');
        return;
    }


    const newUser = {
        id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
        name,
        email,
        phone,
        role,
        status
    };


    users.push(newUser);
    saveToLocalStorage();
    renderUsers();
    toggleAddForm();
}




/**
 * Open edit form and populate with user data
 * @param {number} id - User ID to edit
 */
function editUser(id) {
    // Find user by ID
    const user = users.find(u => u.id === id);
    if (!user) return;

    // Populate edit form with user data
    document.getElementById('editId').value = user.id;
    document.getElementById('editName').value = user.name;
    document.getElementById('editEmail').value = user.email;
    document.getElementById('editPhone').value = user.phone;
    document.getElementById('editRole').value = user.role;
    document.getElementById('editStatus').value = user.status;

    // Show edit form and hide add form
    document.getElementById('editForm').classList.add('active');
    document.getElementById('addForm').classList.remove('active');
}

function updateUser() {
    // Get form values
    const id = parseInt(document.getElementById('editId').value);
    const name = document.getElementById('editName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const phone = document.getElementById('editPhone').value.trim();
    const role = document.getElementById('editRole').value;
    const status = document.getElementById('editStatus').value;

    // Validate required fields
    if (!name || !email) {
        alert('Name and Email are required!');
        return;
    }

    // Find and update user
    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex !== -1) {
        users[userIndex] = { id, name, email, phone, role, status };
        saveToLocalStorage();
        renderUsers();
        cancelEdit();
    }
}


function cancelEdit() {
    document.getElementById('editForm').classList.remove('active');
}




/**
 * Delete a single user
 * @param {number} id - User ID to delete
 */
function deleteUser(id) {

    if (confirm('Are you sure you want to delete this user?')) {
   
        users = users.filter(u => u.id !== id);
        saveToLocalStorage();
        renderUsers();
    }
}



function updateSelection() {
    // Get all checked checkboxes and extract their values
    selectedUsers = Array.from(document.querySelectorAll('.user-checkbox:checked'))
                        .map(cb => parseInt(cb.value));
    
    // Update selected count display
    document.getElementById('selectedCount').textContent = selectedUsers.length;
    document.getElementById('selectedUsers').textContent = selectedUsers.length;
    
    // Show or hide bulk actions bar
    const bulkActions = document.getElementById('bulkActions');
    if (selectedUsers.length > 0) {
        bulkActions.classList.add('active');
    } else {
        bulkActions.classList.remove('active');
    }

    // Update "Select All" checkbox state
    const selectAll = document.getElementById('selectAll');
    selectAll.checked = selectedUsers.length === users.length && users.length > 0;
}


function toggleSelectAll() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('.user-checkbox');
    
  
    checkboxes.forEach(cb => {
        cb.checked = selectAll.checked;
    });
    
    updateSelection();
}



function bulkDelete() {
    // Validate selection
    if (selectedUsers.length === 0) {
        alert('Please select users to delete!');
        return;
    }

    if (confirm(`Are you sure you want to delete ${selectedUsers.length} user(s)?`)) {
    
        users = users.filter(u => !selectedUsers.includes(u.id));
        selectedUsers = [];
        saveToLocalStorage();
        renderUsers();
        document.getElementById('selectAll').checked = false;
    }
}



function toggleBulkUpdate() {
    const form = document.getElementById('bulkUpdateForm');
    form.classList.toggle('active');
    
    // Update dropdown options when showing form
    if (form.classList.contains('active')) {
        updateBulkValueOptions();
    }
}


document.getElementById('bulkField').addEventListener('change', updateBulkValueOptions);

function updateBulkValueOptions() {
    const field = document.getElementById('bulkField').value;
    const valueSelect = document.getElementById('bulkValue');
    
    // Clear existing options
    valueSelect.innerHTML = '<option value="">Select value...</option>';
    
    // Add options based on selected field
    if (field === 'role') {
        valueSelect.innerHTML += '<option value="User">User</option>';
        valueSelect.innerHTML += '<option value="Admin">Admin</option>';
        valueSelect.innerHTML += '<option value="Manager">Manager</option>';
    } else if (field === 'status') {
        valueSelect.innerHTML += '<option value="Active">Active</option>';
        valueSelect.innerHTML += '<option value="Inactive">Inactive</option>';
    }
}


function applyBulkUpdate() {
    // Validate selection
    if (selectedUsers.length === 0) {
        alert('Please select users to update!');
        return;
    }

    // Get selected field and value
    const field = document.getElementById('bulkField').value;
    const value = document.getElementById('bulkValue').value;

    // Validate value selection
    if (!value) {
        alert('Please select a value to update!');
        return;
    }

    // Update all selected users
    users = users.map(u => {
        if (selectedUsers.includes(u.id)) {
            return { ...u, [field]: value };
        }
        return u;
    });

    // Save and reset
    saveToLocalStorage();
    renderUsers();
    toggleBulkUpdate();
    selectedUsers = [];
    document.getElementById('selectAll').checked = false;
}





function updateStats() {
    document.getElementById('totalUsers').textContent = users.length;
}


renderUsers();

document.getElementById("view-json-btn").addEventListener("click", () => {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  alert(JSON.stringify(users, null, 2));
});
