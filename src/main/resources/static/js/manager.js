// manager.js
const authHeader = localStorage.getItem('auth');
const userName = localStorage.getItem('userName');
const userRole = localStorage.getItem('userRole');

// Security Check
if (!authHeader || userRole !== 'MANAGER') {
    window.location.href = '/login.html';
}

window.onload = function() {
    document.getElementById('welcome-text').innerText = "Welcome, " + userName + " (Manager)";
    
    loadAllLeaveRequests();
    initializeCalendar();
};

function initializeCalendar() {
    const calendarEl = document.getElementById('calendar');
    calendarEl.innerHTML = ''; // Prevent multiple calendars from overlapping when updating status
    
    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            // Added timeGridDay to view exact hours easily
            right: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth' 
        },
        height: 'auto',
        editable: false,
        selectable: false,
        eventSources: [
            {
                events: fetchEventsForCalendar
            },
            {
                // Public Holidays List
                events: [
                    { title: 'Republic Day', start: '2026-01-26', color: '#6c757d' },
                    { title: 'Maha Shivaratri', start: '2026-02-14', color: '#6c757d' },
                    { title: 'Holi', start: '2026-03-03', color: '#6c757d' },
                    { title: 'Odisha Day (Utkala Dibasa)', start: '2026-04-01', color: '#6c757d' },
                    { title: 'Independence Day', start: '2026-08-15', color: '#6c757d' },
                    { title: 'Gandhi Jayanti', start: '2026-10-02', color: '#6c757d' },
                    { title: 'Diwali', start: '2026-11-08', color: '#6c757d' },
                    { title: 'Christmas', start: '2026-12-25', color: '#6c757d' }
                ]
            }
        ],
        eventDidMount: function(info) {
            // Apply Custom Status Colors
            if (info.event.extendedProps.status === 'APPROVED') {
                info.el.classList.add('fc-event-approved');
            } else if (info.event.extendedProps.status === 'PENDING') {
                info.el.classList.add('fc-event-pending');
            } else if (info.event.extendedProps.status === 'REJECTED') {
                info.el.classList.add('fc-event-rejected');
            }
        }
    });
    
    calendar.render();
}

function fetchEventsForCalendar(fetchInfo, successCallback, failureCallback) {
    fetch('/api/leaves/all', {
        method: 'GET',
        headers: { 'Authorization': authHeader }
    })
    .then(response => response.json())
    .then(data => {
        const events = data.map(leave => {
            let eventStart = leave.startDate;
            let eventEnd = addDays(leave.endDate, 1);
            let allDayFlag = true;

            // [NEW MAGIC] Time Based Calendar Logic
            // If employee provided both start and end times, map them to FullCalendar's DateTime format
            if (leave.startTime && leave.endTime) {
                eventStart = `${leave.startDate}T${leave.startTime}:00`;
                eventEnd = `${leave.endDate}T${leave.endTime}:00`;
                allDayFlag = false; 
            }

            return {
                id: leave.id,
                title: leave.user.name + " (" + leave.leaveType + ")",
                start: eventStart,
                end: eventEnd,
                allDay: allDayFlag,
                extendedProps: {
                    status: leave.status 
                }
            };
        });
        successCallback(events);
    })
    .catch(error => {
        console.error('Error fetching calendar events:', error);
        failureCallback(error);
    });
}

function addDays(dateStr, days) {
    const result = new Date(dateStr);
    result.setDate(result.getDate() + days);
    return result.toISOString().split('T')[0]; 
}

function loadAllLeaveRequests() {
    fetch('/api/leaves/all', {
        method: 'GET',
        headers: { 'Authorization': authHeader }
    })
    .then(response => response.json())
    .then(data => {
        const tbody = document.getElementById('requests-table-body');
        tbody.innerHTML = ''; 

        data.forEach(leave => {
            let actionButtons = '-';
            if (leave.status === 'PENDING') {
                actionButtons = `
                    <button style="background-color: #28a745; width: auto; padding: 6px 12px; margin-right: 5px; font-size: 13px;" 
                            onclick="updateStatus(${leave.id}, 'APPROVED')">Approve</button>
                    <button class="btn-danger" style="width: auto; padding: 6px 12px; font-size: 13px;" 
                            onclick="updateStatus(${leave.id}, 'REJECTED')">Reject</button>
                `;
            }

            // [NEW] Format the Time display for the Manager's Action Table
            let timeDisplay = (leave.startTime && leave.endTime) ? `${leave.startTime} to ${leave.endTime}` : 'Full Day';

            const row = `<tr>
                <td><strong>${leave.user.name}</strong></td>
                <td>${leave.leaveType}</td>
                <td>${leave.startDate}</td>
                <td>${leave.endDate}</td>
                <td><strong>${timeDisplay}</strong></td> <td>${leave.reason}</td>
                <td><span class="badge status-${leave.status}">${leave.status}</span></td>
                <td>${actionButtons}</td>
            </tr>`;
            tbody.innerHTML += row;
        });
    })
    .catch(error => console.error('Error fetching requests:', error));
}

function updateStatus(requestId, newStatus) {
    const comment = prompt(`Enter comment for ${newStatus} (optional):`, "");
    if (comment === null) return; 

    fetch(`/api/leaves/${requestId}/status?status=${newStatus}&comment=${encodeURIComponent(comment)}`, {
        method: 'PUT',
        headers: { 'Authorization': authHeader }
    })
    .then(async response => {
        if (response.ok) {
            alert(`Leave request ${newStatus} successfully!`);
            loadAllLeaveRequests();
            initializeCalendar(); 
        } else {
            const errorMsg = await response.text();
            alert("Action Failed: " + errorMsg); 
        }
    })
    .catch(error => alert("An error occurred while updating status."));
}

function logout() {
    localStorage.clear(); 
    window.location.href = '/login.html';
}