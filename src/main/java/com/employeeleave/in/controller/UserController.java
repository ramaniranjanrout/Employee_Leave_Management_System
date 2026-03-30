package com.employeeleave.in.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.employeeleave.in.model.LeaveBalance;
import com.employeeleave.in.model.Role;
import com.employeeleave.in.model.User;
import com.employeeleave.in.repository.LeaveBalanceRepository;
import com.employeeleave.in.repository.UserRepository;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LeaveBalanceRepository leaveBalanceRepository;

    @GetMapping("/me")
    public ResponseEntity<?> getUserDetails(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
       
        user.setPassword(null); 
        return ResponseEntity.ok(user);
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Error: Email already exists!");
        }
        user.setPassword("{noop}" + user.getPassword());

        User savedUser = userRepository.save(user);

        if (savedUser.getRole() == Role.EMPLOYEE) {
            LeaveBalance balance = new LeaveBalance();
            balance.setUser(savedUser);
            balance.setVacationDays(15);
            balance.setSickLeaveDays(10);
            leaveBalanceRepository.save(balance);
        }

        return ResponseEntity.ok("Registration successful!");
    }
    
    @GetMapping("/all")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userRepository.findAll();
            users.forEach(user -> user.setPassword(null)); 
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error fetching users");
        }
    }
}
