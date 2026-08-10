package com.project.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000)
    private String description;

    private String category;
    private String priority;
    private String status;
    private String source;
    private String department;
    private String location;
    private String deviceId;

    @Column(name = "user_attachment")
    private String userAttachment;

    @Column(name = "resolution_attachment")
    private String resolutionAttachment;

    // Who filed the complaint
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id")
    private User user;

    // Which staff member is handling this complaint
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "assigned_to_id")
    private User assignedTo;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }

    // ── Getters ──────────────────────────────────────
    public Long getId() { return id; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public String getPriority() { return priority; }
    public String getStatus() { return status; }
    public String getSource() { return source; }
    public String getDepartment() { return department; }
    public String getLocation() { return location; }
    public String getDeviceId() { return deviceId; }
    public String getUserAttachment() { return userAttachment; }
    public String getResolutionAttachment() { return resolutionAttachment; }
    public User getUser() { return user; }
    public User getAssignedTo() { return assignedTo; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public LocalDateTime getResolvedAt() { return resolvedAt; }

    // ── Setters ──────────────────────────────────────
    public void setId(Long id) { this.id = id; }
    public void setDescription(String description) { this.description = description; }
    public void setCategory(String category) { this.category = category; }
    public void setPriority(String priority) { this.priority = priority; }
    public void setStatus(String status) { this.status = status; }
    public void setSource(String source) { this.source = source; }
    public void setDepartment(String department) { this.department = department; }
    public void setLocation(String location) { this.location = location; }
    public void setDeviceId(String deviceId) { this.deviceId = deviceId; }
    public void setUserAttachment(String userAttachment) { this.userAttachment = userAttachment; }
    public void setResolutionAttachment(String resolutionAttachment) { this.resolutionAttachment = resolutionAttachment; }
    public void setUser(User user) { this.user = user; }
    public void setAssignedTo(User assignedTo) { this.assignedTo = assignedTo; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }

    // ── Builder ──────────────────────────────────────
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final Complaint c = new Complaint();
        public Builder description(String v) { c.description = v; return this; }
        public Builder category(String v) { c.category = v; return this; }
        public Builder priority(String v) { c.priority = v; return this; }
        public Builder status(String v) { c.status = v; return this; }
        public Builder source(String v) { c.source = v; return this; }
        public Builder department(String v) { c.department = v; return this; }
        public Builder location(String v) { c.location = v; return this; }
        public Builder deviceId(String v) { c.deviceId = v; return this; }
        public Builder userAttachment(String v) { c.userAttachment = v; return this; }
        public Builder resolutionAttachment(String v) { c.resolutionAttachment = v; return this; }
        public Builder user(User v) { c.user = v; return this; }
        public Builder assignedTo(User v) { c.assignedTo = v; return this; }
        public Complaint build() { return c; }
    }
}
