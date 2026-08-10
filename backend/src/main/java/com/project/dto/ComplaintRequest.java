package com.project.dto;

public class ComplaintRequest {
    private String description;
    private String category;
    private String location;
    private String priority;
    private String source;
    private String deviceId;

    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public String getLocation() { return location; }
    public String getPriority() { return priority; }
    public String getSource() { return source; }
    public String getDeviceId() { return deviceId; }

    public void setDescription(String d) { this.description = d; }
    public void setCategory(String c) { this.category = c; }
    public void setLocation(String l) { this.location = l; }
    public void setPriority(String p) { this.priority = p; }
    public void setSource(String s) { this.source = s; }
    public void setDeviceId(String d) { this.deviceId = d; }
}
