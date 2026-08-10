package com.project.dto;

public class IoTComplaintRequest {
    private String description;
    private String priority;
    private String deviceId;
    private String location;

    public String getDescription() { return description; }
    public String getPriority() { return priority; }
    public String getDeviceId() { return deviceId; }
    public String getLocation() { return location; }

    public void setDescription(String d) { this.description = d; }
    public void setPriority(String p) { this.priority = p; }
    public void setDeviceId(String d) { this.deviceId = d; }
    public void setLocation(String l) { this.location = l; }
}
