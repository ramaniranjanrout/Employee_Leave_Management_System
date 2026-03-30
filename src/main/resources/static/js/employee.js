// employee.js
const authHeader = localStorage.getItem('auth');
const userId = localStorage.getItem('userId');
const userName = localStorage.getItem('userName');
const userRole = localStorage.getItem('userRole');

if (!authHeader || userRole !== 'EMPLOYEE') {
    window.location.href = '/login.html';
}

window.onload = function() {
    document.getElementById('welcome-text').innerText = "Welcome, " + userName;
    loadLeaveHistory();
    loadLeaveBalance();
};

function loadLeaveHistory() {
    fetch(`/api/leaves/user/${userId}`, {
        method: 'GET',
        headers: { 'Authorization': authHeader }
    })
    .then(response => response.json())
    .then(data => {
        const tbody = document.getElementById('history-table-body');
        tbody.innerHTML = ''; 

        data.forEach(leave => {
            // ପୁରୁଣା ଛୁଟି ରେକର୍ଡ ରେ ସମୟ ଦେଖାଇବା ପାଇଁ
            let startTimeStr = leave.startTime ? `<br><small style="color:gray;">${leave.startTime}</small>` : '';
            let endTimeStr = leave.endTime ? `<br><small style="color:gray;">${leave.endTime}</small>` : '';

            const row = `<tr>
                <td>${leave.leaveType}</td>
                <td>${leave.startDate} ${startTimeStr}</td>
                <td>${leave.endDate} ${endTimeStr}</td>
                <td>${leave.reason}</td>
                <td><span class="badge status-${leave.status}">${leave.status}</span></td>
                <td>${leave.managerComment ? leave.managerComment : '-'}</td>
            </tr>`;
            tbody.innerHTML += row;
        });
    })
    .catch(error => console.error('Error fetching history:', error));
}

function loadLeaveBalance() {
    fetch(`/api/leaves/balance/${userId}`, {
        method: 'GET',
        headers: { 'Authorization': authHeader }
    })
    .then(response => response.json())
    .then(data => {
        document.getElementById('vacation-balance').innerText = data.vacationDays + " Days";
        document.getElementById('sick-balance').innerText = data.sickLeaveDays + " Days";
    })
    .catch(error => console.error('Error fetching balance:', error));
}

function applyLeave(event) {
    event.preventDefault(); 

    // ଏଠାରେ ଆମେ ନୂଆ Time ଫିଲ୍ଡ୍ ଦେଉଛୁ ଏବଂ ପୁରୁଣା duration କୁ ହଟାଇ ଦେଇଛୁ
    const requestData = {
        user: { id: userId },
        leaveType: document.getElementById('leaveType').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        startTime: document.getElementById('startTime').value, 
        endTime: document.getElementById('endTime').value,     
        reason: document.getElementById('reason').value
    };

    fetch('/api/leaves/apply', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': authHeader
        },
        body: JSON.stringify(requestData)
    })
    .then(async response => {
        if (response.ok) {
            alert("Leave request submitted successfully!");
            document.getElementById('leave-form').reset(); 
            loadLeaveHistory(); 
            loadLeaveBalance();
        } else {
            const errorMsg = await response.text();
            alert("Failed: " + errorMsg); 
        }
    })
    .catch(error => {
        alert("An error occurred while applying for leave.");
        console.error(error);
    });
}

function logout() {
    localStorage.clear(); 
    window.location.href = '/login.html';
}