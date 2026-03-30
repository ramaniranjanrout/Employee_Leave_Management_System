const authHeader = localStorage.getItem('auth');
const userRole = localStorage.getItem('userRole');


if (!authHeader || userRole !== 'MANAGER') {
    window.location.href = '/login.html';
}

window.onload = function() {
    loadCompanyUsers();
};

function loadCompanyUsers() {
    fetch('/api/users/all', {
        method: 'GET',
        headers: { 'Authorization': authHeader }
    })
    .then(response => response.json())
    .then(data => {
        const tbody = document.getElementById('users-table-body');
        tbody.innerHTML = ''; 

        data.forEach(user => {
            let roleBadge = user.role === 'MANAGER' 
                ? `<span class="badge" style="background-color: #dc3545; color: white; padding: 5px 10px;">MANAGER</span>` 
                : `<span class="badge" style="background-color: #007bff; color: white; padding: 5px 10px;">EMPLOYEE</span>`;

            const row = `<tr>
                <td><strong>${user.id}</strong></td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${roleBadge}</td>
            </tr>`;
            tbody.innerHTML += row;
        });
    })
    .catch(error => console.error('Error fetching users:', error));
}

function logout() {
    localStorage.clear(); 
    window.location.href = '/login.html';
}