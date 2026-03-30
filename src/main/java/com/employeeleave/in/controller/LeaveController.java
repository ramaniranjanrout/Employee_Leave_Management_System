package com.employeeleave.in.controller;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.employeeleave.in.model.LeaveBalance;
import com.employeeleave.in.model.LeaveRequest;
import com.employeeleave.in.model.Status;
import com.employeeleave.in.service.LeaveService;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin(origins = "*")
public class LeaveController {

    @Autowired
    private LeaveService leaveService;

    @PostMapping("/apply")
    public ResponseEntity<?> applyLeave(@RequestBody LeaveRequest request) {
        try {
            LeaveRequest savedRequest = leaveService.applyLeave(request);
            return ResponseEntity.ok(savedRequest);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<LeaveRequest>> getMyLeaves(@PathVariable Long userId) {
        List<LeaveRequest> history = leaveService.getLeaveHistoryByUserId(userId);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/all")
    public ResponseEntity<List<LeaveRequest>> getAllLeaves() {
        List<LeaveRequest> allRequests = leaveService.getAllLeaveRequests();
        return ResponseEntity.ok(allRequests);
    }

    @PutMapping("/{requestId}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long requestId,
            @RequestParam Status status,
            @RequestParam(required = false) String comment) {
        try {
            LeaveRequest updatedRequest = leaveService.updateLeaveStatus(requestId, status, comment);
            return ResponseEntity.ok(updatedRequest);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @GetMapping("/balance/{userId}")
    public ResponseEntity<?> getLeaveBalance(@PathVariable Long userId) {
        try {
            LeaveBalance balance = leaveService.getLeaveBalance(userId);
            return ResponseEntity.ok(balance);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
