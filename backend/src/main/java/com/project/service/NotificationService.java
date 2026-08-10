package com.project.service;

import com.project.entity.Complaint;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private final JavaMailSender mailSender;

    public NotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendComplaintConfirmation(String toEmail, Complaint complaint) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(toEmail);
            msg.setSubject("Complaint Received – #" + complaint.getId());
            msg.setText("Your complaint #" + complaint.getId() + " has been received.\n"
                    + "Category: " + complaint.getCategory() + "\n"
                    + "Priority: " + complaint.getPriority() + "\n"
                    + "Department: " + complaint.getDepartment());
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Email notification failed (check mail config): {}", e.getMessage());
        }
    }

    @Async
    public void sendStatusUpdate(String toEmail, Complaint complaint) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(toEmail);
            msg.setSubject("Complaint #" + complaint.getId() + " → " + complaint.getStatus());
            msg.setText("Your complaint status updated to: " + complaint.getStatus());
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Status update email failed: {}", e.getMessage());
        }
    }

    @Async
    public void sendIoTAlert(String adminEmail, Complaint complaint) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(adminEmail);
            msg.setSubject("⚠️ IoT Alert – " + complaint.getCategory());
            msg.setText("IoT Alert from device: " + complaint.getDeviceId()
                    + "\nIssue: " + complaint.getDescription()
                    + "\nPriority: " + complaint.getPriority());
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("IoT alert email failed: {}", e.getMessage());
        }
    }

    @Async
    public void sendComplaintToStaff(String staffEmail, Complaint complaint) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(staffEmail);
            msg.setSubject("New Task Assigned – Complaint #" + complaint.getId());
            msg.setText("A new complaint has been assigned to your department.\n\n"
                    + "Category: " + complaint.getCategory() + "\n"
                    + "Priority: " + complaint.getPriority() + "\n"
                    + "Description: " + complaint.getDescription() + "\n\n"
                    + "Please log in to the portal to view more details.");
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Staff notification email failed: {}", e.getMessage());
        }
    }

    @Async
    public void sendComplaintToAdmin(String adminEmail, Complaint complaint) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(adminEmail);
            String priorityIcon = complaint.getPriority().equalsIgnoreCase("URGENT") ? "🚨 " : "📝 ";
            msg.setSubject(priorityIcon + "New Complaint Logged – " + complaint.getCategory());
            msg.setText("A new complaint was submitted to the system.\n\n"
                    + "Source: " + complaint.getSource() + "\n"
                    + "Category: " + complaint.getCategory() + "\n"
                    + "Priority: " + complaint.getPriority() + "\n"
                    + "Assigned To: " + (complaint.getAssignedTo() != null ? complaint.getAssignedTo().getName() : "Unassigned") + "\n"
                    + "Description: " + complaint.getDescription());
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Admin notification email failed: {}", e.getMessage());
        }
    }
}
