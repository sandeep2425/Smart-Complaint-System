package com.project.dto;

public class AssignRequest {
    private String department;
    private Long staffId; // optional: admin can pick a specific staff

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public Long getStaffId() { return staffId; }
    public void setStaffId(Long staffId) { this.staffId = staffId; }
}
