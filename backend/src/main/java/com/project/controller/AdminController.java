package com.project.controller;

import com.project.entity.Role;
import com.project.entity.User;
import com.project.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ─── Get all users ────────────────────────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    // ─── Get only staff (for assign dropdown) ────────────────────────────────
    @GetMapping("/staff")
    public ResponseEntity<List<User>> getAllStaff() {
        return ResponseEntity.ok(userRepository.findByRole(Role.STAFF));
    }

    // ─── Get staff by department ──────────────────────────────────────────────
    @GetMapping("/staff/department/{dept}")
    public ResponseEntity<List<User>> getStaffByDepartment(@PathVariable String dept) {
        return ResponseEntity.ok(userRepository.findByDepartment(dept));
    }

    // ─── Create a staff / admin / user account ────────────────────────────────
    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody CreateUserRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already in use"));
        }
        User user = User.builder()
                .name(req.name())
                .email(req.email())
                .password(passwordEncoder.encode(req.password()))
                .role(Role.valueOf(req.role().toUpperCase()))
                .department(req.department())
                .build();
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "User created", "id", user.getId()));
    }

    // ─── Change role ──────────────────────────────────────────────────────────
    @PatchMapping("/users/{id}/role")
    public ResponseEntity<?> changeRole(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(Role.valueOf(body.get("role").toUpperCase()));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Role updated"));
    }

    // ─── Change department ────────────────────────────────────────────────────
    @PatchMapping("/users/{id}/department")
    public ResponseEntity<?> changeDepartment(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setDepartment(body.get("department"));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Department updated"));
    }

    // ─── Delete user ──────────────────────────────────────────────────────────
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "User deleted"));
    }

    // ─── Health ───────────────────────────────────────────────────────────────
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        long totalUsers = userRepository.count();
        long staffCount = userRepository.findByRole(Role.STAFF).size();
        Map<String, Long> deptBreakdown = userRepository.findByRole(Role.STAFF).stream()
                .filter(u -> u.getDepartment() != null)
                .collect(Collectors.groupingBy(User::getDepartment, Collectors.counting()));
        return ResponseEntity.ok(Map.of(
                "status", "running",
                "totalUsers", totalUsers,
                "staffCount", staffCount,
                "departmentBreakdown", deptBreakdown
        ));
    }

    record CreateUserRequest(String name, String email, String password, String role, String department) {}
}
