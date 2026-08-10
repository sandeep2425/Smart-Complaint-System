package com.project.controller;

import com.project.dto.IoTComplaintRequest;
import com.project.entity.Complaint;
import com.project.service.ComplaintService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Public endpoint — no JWT required.
 * ESP32 devices POST sensor alerts directly here.
 */
@RestController
@RequestMapping("/api/iot")
public class IoTController {

    private static final Logger log = LoggerFactory.getLogger(IoTController.class);

    private final ComplaintService complaintService;

    public IoTController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping("/complaint")
    public ResponseEntity<?> receiveIoTComplaint(@RequestBody IoTComplaintRequest request) {
        try {
            log.info("IoT alert received from device: {} → {}", request.getDeviceId(), request.getDescription());
            Complaint complaint = complaintService.submitIoTComplaint(request);
            return ResponseEntity.ok(Map.of(
                    "status", "received",
                    "complaintId", complaint.getId(),
                    "category", complaint.getCategory(),
                    "priority", complaint.getPriority(),
                    "department", complaint.getDepartment()
            ));
        } catch (Exception e) {
            log.error("IoT complaint processing failed: {}", e.getMessage());
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/ping")
    public ResponseEntity<Map<String, String>> ping() {
        return ResponseEntity.ok(Map.of("status", "online", "service", "CivicSense IoT Gateway"));
    }
}
