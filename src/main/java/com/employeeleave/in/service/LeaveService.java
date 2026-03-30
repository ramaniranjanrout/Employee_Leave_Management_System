package com.employeeleave.in.service;

import java.time.temporal.ChronoUnit;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

import com.employeeleave.in.model.LeaveBalance;
import com.employeeleave.in.model.LeaveRequest;
import com.employeeleave.in.model.LeaveType;
import com.employeeleave.in.model.Status;
import com.employeeleave.in.repository.LeaveBalanceRepository;
import com.employeeleave.in.repository.LeaveRequestRepository;
import org.springframework.transaction.annotation.Transactional;


@Service
public class LeaveService {

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    @Autowired
    private LeaveBalanceRepository leaveBalanceRepository;

    public LeaveRequest applyLeave(LeaveRequest request) {
        LeaveBalance balance = leaveBalanceRepository.findByUserId(request.getUser().getId())
                .orElseThrow(() -> new RuntimeException("Leave balance not found for the user."));
        long daysRequested = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate()) + 1;

        if (daysRequested <= 0) {
            throw new RuntimeException("Invalid dates: End date must be on or after the Start date.");
        }
        if (request.getLeaveType() == LeaveType.VACATION && balance.getVacationDays() < daysRequested) {
            throw new RuntimeException("Insufficient Vacation Leave balance. Available: " + balance.getVacationDays() + " days.");
        } else if (request.getLeaveType() == LeaveType.SICK_LEAVE && balance.getSickLeaveDays() < daysRequested) {
            throw new RuntimeException("Insufficient Sick Leave balance. Available: " + balance.getSickLeaveDays() + " days.");
        }
        request.setStatus(Status.PENDING); 
        return leaveRequestRepository.save(request);
    }

    @Transactional
    public LeaveRequest updateLeaveStatus(Long requestId, Status newStatus, String comment) {
        LeaveRequest request = leaveRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found."));
        if (newStatus == Status.APPROVED) {
            LeaveBalance balance = leaveBalanceRepository.findByUserId(request.getUser().getId())
                    .orElseThrow(() -> new RuntimeException("Leave balance not found for the user."));

            long daysRequested = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate()) + 1;

            if (request.getLeaveType() == LeaveType.VACATION) {
                if (balance.getVacationDays() >= daysRequested) {
                    balance.setVacationDays((int) (balance.getVacationDays() - daysRequested));
                } else {
                    throw new RuntimeException("Cannot approve: Employee does not have enough Vacation Leave.");
                }
            } else if (request.getLeaveType() == LeaveType.SICK_LEAVE) {
                if (balance.getSickLeaveDays() >= daysRequested) {
                    balance.setSickLeaveDays((int) (balance.getSickLeaveDays() - daysRequested));
                } else {
                    throw new RuntimeException("Cannot approve: Employee does not have enough Sick Leave.");
                }
            }
            leaveBalanceRepository.save(balance);
        }
        request.setStatus(newStatus);
        request.setManagerComment(comment);
        return leaveRequestRepository.save(request);
    }
    public List<LeaveRequest> getLeaveHistoryByUserId(Long userId) {
        return leaveRequestRepository.findByUserId(userId);
    }
    public List<LeaveRequest> getAllLeaveRequests() {
        return leaveRequestRepository.findAll();
    }

    public LeaveBalance getLeaveBalance(Long userId) {
        return leaveBalanceRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Leave balance not found for the user."));
    }
}
