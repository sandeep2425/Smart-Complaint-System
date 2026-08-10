package com.project.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.project.repository.UserRepository;

import java.util.HashMap;
import java.util.Map;
import java.util.List;

@Service
public class MLService {

    private static final Logger log = LoggerFactory.getLogger(MLService.class);

    @Value("${ml.service.url}")
    private String mlServiceUrl;

    private final RestTemplate restTemplate;
    private final UserRepository userRepository;

    public MLService(RestTemplate restTemplate, UserRepository userRepository) {
        this.restTemplate = restTemplate;
        this.userRepository = userRepository;
    }

    @SuppressWarnings("unchecked")
    public MLResult classify(String text) {
        try {
            // Fetch dynamic departments from DB and add default ones to ensure baseline
            List<String> departments = new java.util.ArrayList<>(userRepository.findDistinctDepartments());
            if (!departments.contains("Water Department")) departments.add("Water Department");
            if (!departments.contains("Waste Management")) departments.add("Waste Management");
            if (!departments.contains("Electricity")) departments.add("Electricity");
            if (!departments.contains("Transport")) departments.add("Transport");
            if (!departments.contains("Maintenance")) departments.add("Maintenance");
            if (!departments.contains("General")) departments.add("General");

            Map<String, Object> request = new HashMap<>();
            request.put("text", text);
            request.put("departments", departments);

            Map<String, Object> response = restTemplate.postForObject(
                    mlServiceUrl + "/classify", request, Map.class);

            if (response != null) {
                String category = String.valueOf(response.getOrDefault("category", "General"));
                String priority = String.valueOf(response.getOrDefault("priority", "NORMAL"));
                String department = String.valueOf(response.getOrDefault("department", mapCategoryToDepartment(category)));
                return new MLResult(category, priority, department);
            }
        } catch (Exception e) {
            log.warn("ML service unavailable, using keyword fallback: {}", e.getMessage());
        }
        return fallbackClassify(text);
    }

    private MLResult fallbackClassify(String text) {
        String lower = text.toLowerCase();
        if (lower.contains("water") || lower.contains("pipe") || lower.contains("leak") || lower.contains("flood")) {
            return new MLResult("Water", "HIGH", "Water Department");
        } else if (lower.contains("garbage") || lower.contains("dustbin") || lower.contains("waste") || lower.contains("trash") || lower.contains("overflow") || lower.contains("clean")) {
            return new MLResult("Waste Management", "HIGH", "Waste Management");
        } else if (lower.contains("electricity") || lower.contains("power") || lower.contains("light")) {
            return new MLResult("Electricity", "HIGH", "Electricity");
        } else if (lower.contains("gas") || lower.contains("pollution") || lower.contains("air") || lower.contains("smell")) {
            return new MLResult("Air Quality", "URGENT", "Waste Management");
        } else if (lower.contains("road") || lower.contains("pothole") || lower.contains("transport")) {
            return new MLResult("Transport", "NORMAL", "Transport");
        } else if (lower.contains("urgent") || lower.contains("emergency") || lower.contains("danger")) {
            return new MLResult("General", "URGENT", "General");
        } else {
            return new MLResult("General", "NORMAL", "General");
        }
    }

    private String mapCategoryToDepartment(String category) {
        return switch (category.toLowerCase()) {
            case "water" -> "Water Department";
            case "waste management", "waste" -> "Waste Management";
            case "electricity" -> "Electricity";
            case "transport" -> "Transport";
            case "air quality" -> "Waste Management";
            default -> "General";
        };
    }

    public record MLResult(String category, String priority, String department) {}
}
