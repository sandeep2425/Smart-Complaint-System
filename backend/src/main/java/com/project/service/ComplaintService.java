package com.project.service;

import com.project.dto.AssignRequest;
import com.project.dto.ComplaintRequest;
import com.project.dto.IoTComplaintRequest;
import com.project.entity.Complaint;
import com.project.entity.Role;
import com.project.entity.User;
import com.project.repository.ComplaintRepository;
import com.project.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class ComplaintService {

    private static final Logger log = LoggerFactory.getLogger(ComplaintService.class);

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final MLService mlService;
    private final NotificationService notificationService;
    private final FileStorageService fileStorageService;

    public ComplaintService(ComplaintRepository complaintRepository,
            UserRepository userRepository,
            MLService mlService,
            NotificationService notificationService,
            FileStorageService fileStorageService) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.mlService = mlService;
        this.notificationService = notificationService;
        this.fileStorageService = fileStorageService;
    }

    // ─── USER: Submit complaint → auto-classify + auto-assign to dept staff ──
    public Complaint submitComplaint(ComplaintRequest req, MultipartFile file) {
        User currentUser = getCurrentUser();
        MLService.MLResult ml = mlService.classify(req.getDescription());

        String category = (req.getCategory() != null && !req.getCategory().isBlank())
                ? req.getCategory()
                : ml.category();
        String priority = (req.getPriority() != null && !req.getPriority().isBlank())
                ? req.getPriority()
                : ml.priority();
        String department = ml.department();

        // Auto-assign: find staff member whose department matches
        Optional<User> staffOpt = userRepository.findFirstByRoleAndDepartment(Role.STAFF, department);

        Complaint.Builder builder = Complaint.builder()
                .description(req.getDescription())
                .category(category)
                .priority(priority)
                .status(staffOpt.isPresent() ? "ASSIGNED" : "OPEN")
                .source("USER")
                .department(department)
                .location(req.getLocation())
                .user(currentUser);

        staffOpt.ifPresent(staff -> {
            builder.assignedTo(staff);
        });

        Complaint complaint = builder.build();
        if (staffOpt.isPresent()) {
            complaint.setAssignedAt(LocalDateTime.now());
        }

        if (file != null && !file.isEmpty()) {
            String fileUrl = fileStorageService.storeFile(file);
            complaint.setUserAttachment(fileUrl);
        }

        Complaint saved = complaintRepository.save(complaint);
        notificationService.sendComplaintConfirmation(currentUser.getEmail(), saved);

        if (staffOpt.isPresent()) {
            notificationService.sendComplaintToStaff(staffOpt.get().getEmail(), saved);
        }
        notifyAdmins(saved);

        log.info("Complaint #{} filed by {} → Category: {}, Dept: {}, AssignedTo: {}",
                saved.getId(), currentUser.getEmail(), category, department,
                staffOpt.map(User::getName).orElse("Unassigned"));
        return saved;
    }

    // ─── IoT complaint ────────────────────────────────────────────────────────
    public Complaint submitIoTComplaint(IoTComplaintRequest req) {

        String desc = req.getDescription().toLowerCase();

        String category;
        String department;

        if (desc.contains("gas")) {
            category = "Air";
            department = "Pollution Control";
        } else if (desc.contains("dustbin") || desc.contains("waste")) {
            category = "Waste";
            department = "Sanitation";
        } else if (desc.contains("water")) {
            category = "Water";
            department = "Water Supply";
        } else {
            category = "General";
            department = "General";
        }

        String priority = (req.getPriority() != null && !req.getPriority().isBlank())
                ? req.getPriority().toUpperCase()
                : "HIGH";

        Optional<User> staffOpt = userRepository.findFirstByRoleAndDepartment(Role.STAFF, department);

        Complaint complaint = Complaint.builder()
                .description(req.getDescription())
                .category(category)
                .priority(priority)
                .status(staffOpt.isPresent() ? "ASSIGNED" : "OPEN")
                .source("IOT")
                .department(department)
                .location(req.getLocation() != null ? req.getLocation() : "Auto-detected")
                .deviceId(req.getDeviceId())
                .assignedTo(staffOpt.orElse(null))
                .build();

        if (staffOpt.isPresent())
            complaint.setAssignedAt(LocalDateTime.now());

        Complaint saved = complaintRepository.save(complaint);
        
        if (staffOpt.isPresent()) {
            notificationService.sendComplaintToStaff(staffOpt.get().getEmail(), saved);
        }
        notifyAdmins(saved);

        return saved;
    }

    // ─── USER: get own complaints ──────────────────────────────────────────────
    public List<Complaint> getMyComplaints() {
        User currentUser = getCurrentUser();
        return complaintRepository.findByUserOrderByCreatedAtDesc(currentUser);
    }

    // ─── STAFF: get complaints for their department (dept-specific + General) ──
    public List<Complaint> getStaffComplaints() {
        User staff = getCurrentUser();
        String dept = staff.getDepartment();
        if (dept == null || dept.isBlank()) {
            // No department set → return all non-closed (fallback)
            return complaintRepository.findAll().stream()
                    .filter(c -> !"CLOSED".equals(c.getStatus()))
                    .sorted(Comparator.comparing(Complaint::getCreatedAt).reversed())
                    .toList();
        }
        // Return complaints assigned to this staff OR matching their department OR
        // General
        return complaintRepository.findByDepartmentOrGeneral(dept);
    }

    // ─── ADMIN: get all complaints with optional filters ──────────────────────
    public List<Complaint> getAllComplaints(String status, String source, String department) {
        List<Complaint> all = complaintRepository.findAll();
        if (status != null && !status.isBlank())
            all = all.stream().filter(c -> c.getStatus().equalsIgnoreCase(status)).toList();
        if (source != null && !source.isBlank())
            all = all.stream().filter(c -> c.getSource() != null && c.getSource().equalsIgnoreCase(source)).toList();
        if (department != null && !department.isBlank())
            all = all.stream().filter(c -> department.equalsIgnoreCase(c.getDepartment())).toList();
        return all.stream().sorted(Comparator.comparing(Complaint::getCreatedAt).reversed()).toList();
    }

    // ─── STAFF/ADMIN: update status ───────────────────────────────────────────
    public Complaint updateStatus(Long id, String status, MultipartFile file) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found: " + id));
        complaint.setStatus(status.toUpperCase());
        if (status.equalsIgnoreCase("RESOLVED")) {
            complaint.setResolvedAt(LocalDateTime.now());
            if (file != null && !file.isEmpty()) {
                String fileUrl = fileStorageService.storeFile(file);
                complaint.setResolutionAttachment(fileUrl);
            }
            if (complaint.getUser() != null)
                notificationService.sendStatusUpdate(complaint.getUser().getEmail(), complaint);
        }
        if (status.equalsIgnoreCase("ASSIGNED"))
            complaint.setAssignedAt(LocalDateTime.now());
        return complaintRepository.save(complaint);
    }

    // ─── ADMIN: assign dept + optionally a specific staff member ─────────────
    public Complaint assignComplaint(Long id, AssignRequest req) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found: " + id));

        if (req.getDepartment() != null && !req.getDepartment().isBlank()) {
            complaint.setDepartment(req.getDepartment());
        }

        if (req.getStaffId() != null) {
            // Admin picked a specific staff member
            User staff = userRepository.findById(req.getStaffId())
                    .orElseThrow(() -> new RuntimeException("Staff not found: " + req.getStaffId()));
            complaint.setAssignedTo(staff);
            complaint.setStatus("ASSIGNED");
            complaint.setAssignedAt(LocalDateTime.now());
        } else if (req.getDepartment() != null) {
            // Auto-assign to first staff in that department
            userRepository.findFirstByRoleAndDepartment(Role.STAFF, req.getDepartment())
                    .ifPresent(staff -> {
                        complaint.setAssignedTo(staff);
                        complaint.setStatus("ASSIGNED");
                        complaint.setAssignedAt(LocalDateTime.now());
                    });
            if (complaint.getAssignedTo() == null)
                complaint.setStatus("OPEN");
        }

        return complaintRepository.save(complaint);
    }

    // ─── Analytics ────────────────────────────────────────────────────────────
    public Map<String, Object> getAnalytics() {
        List<Complaint> all = complaintRepository.findAll();

        Map<String, Long> deptMap = new LinkedHashMap<>();
        all.forEach(c -> {
            if (c.getDepartment() != null)
                deptMap.merge(c.getDepartment(), 1L, Long::sum);
        });
        List<Map<String, Object>> departmentCounts = deptMap.entrySet().stream()
                .map(e -> Map.<String, Object>of("department", e.getKey(), "count", e.getValue())).toList();

        Map<String, Long> statusMap = new LinkedHashMap<>();
        all.forEach(c -> statusMap.merge(c.getStatus(), 1L, Long::sum));
        List<Map<String, Object>> statusCounts = statusMap.entrySet().stream()
                .map(e -> Map.<String, Object>of("name", e.getKey(), "value", e.getValue())).toList();

        List<Map<String, Object>> weeklyData = List.of(
                Map.of("week", "W1", "complaints", 8, "resolved", 5),
                Map.of("week", "W2", "complaints", 12, "resolved", 9),
                Map.of("week", "W3", "complaints", 7, "resolved", 6),
                Map.of("week", "W4", "complaints", 15, "resolved", 11),
                Map.of("week", "W5", "complaints", all.size(), "resolved",
                        all.stream().filter(c -> c.getStatus().equals("RESOLVED")).count()));

        double avgResolution = all.stream()
                .filter(c -> c.getResolvedAt() != null && c.getCreatedAt() != null)
                .mapToLong(c -> java.time.Duration.between(c.getCreatedAt(), c.getResolvedAt()).toHours())
                .average().orElse(0);

        long iotCount = all.stream().filter(c -> "IOT".equals(c.getSource())).count();
        long urgentPending = all.stream()
                .filter(c -> "URGENT".equals(c.getPriority())
                        && !"RESOLVED".equals(c.getStatus())
                        && !"CLOSED".equals(c.getStatus()))
                .count();
        long openUnassigned = all.stream()
                .filter(c -> "OPEN".equals(c.getStatus()) && c.getAssignedTo() == null).count();

        // Staff performance
        Map<String, Long> staffResolved = new LinkedHashMap<>();
        all.stream()
                .filter(c -> "RESOLVED".equals(c.getStatus()) && c.getAssignedTo() != null)
                .forEach(c -> staffResolved.merge(c.getAssignedTo().getName(), 1L, Long::sum));

        return Map.of(
                "totalComplaints", all.size(),
                "iotComplaints", iotCount,
                "urgentPending", urgentPending,
                "openUnassigned", openUnassigned,
                "avgResolutionHours", Math.round(avgResolution),
                "departmentCounts", departmentCounts,
                "statusCounts", statusCounts,
                "weeklyData", weeklyData,
                "staffPerformance", staffResolved);
    }

    public void deleteComplaint(Long id) {
        complaintRepository.deleteById(id);
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    private void notifyAdmins(Complaint complaint) {
        List<User> admins = userRepository.findByRole(Role.ADMIN);
        for (User admin : admins) {
            if (admin.getEmail() != null && !admin.getEmail().isBlank()) {
                notificationService.sendComplaintToAdmin(admin.getEmail(), complaint);
            }
        }
    }
}
