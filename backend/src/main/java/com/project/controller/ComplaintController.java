package com.project.controller;

import com.project.dto.AssignRequest;
import com.project.dto.ComplaintRequest;
import com.project.dto.StatusUpdateRequest;
import com.project.entity.Complaint;
import com.project.service.ComplaintService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/complaint")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> submitComplaint(@ModelAttribute ComplaintRequest request, 
                                             @RequestParam(value = "file", required = false) MultipartFile file) {
        try {
            return ResponseEntity.ok(complaintService.submitComplaint(request, file));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<Complaint>> getMyComplaints() {
        return ResponseEntity.ok(complaintService.getMyComplaints());
    }

    // Staff: see complaints for their department + General
    @GetMapping("/assigned")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<List<Complaint>> getStaffComplaints() {
        return ResponseEntity.ok(complaintService.getStaffComplaints());
    }

    // Admin: get all complaints with optional filters
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<List<Complaint>> getAllComplaints(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String department) {
        return ResponseEntity.ok(complaintService.getAllComplaints(status, source, department));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<?> updateStatus(@PathVariable Long id,
                                          @RequestParam("status") String status,
                                          @RequestParam(value = "file", required = false) MultipartFile file) {
        try {
            return ResponseEntity.ok(complaintService.updateStatus(id, status, file));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // Admin: assign department and/or staff
    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> assignComplaint(@PathVariable Long id,
                                             @RequestBody AssignRequest request) {
        try {
            return ResponseEntity.ok(complaintService.assignComplaint(id, request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/analytics")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<Map<String, Object>> getAnalytics() {
        return ResponseEntity.ok(complaintService.getAnalytics());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteComplaint(@PathVariable Long id) {
        complaintService.deleteComplaint(id);
        return ResponseEntity.ok(Map.of("message", "Deleted successfully"));
    }
}
