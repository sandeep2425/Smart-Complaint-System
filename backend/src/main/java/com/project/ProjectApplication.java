package com.project;

import com.project.entity.Role;
import com.project.entity.User;
import com.project.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class ProjectApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProjectApplication.class, args);
    }

    @Bean
    CommandLineRunner dataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        Logger log = LoggerFactory.getLogger(ProjectApplication.class);
        return args -> {
            // Replaced admin@civicsense.com with your real email so you receive the admin notifications!
            seedUser(userRepository, passwordEncoder, "Admin User",    "sai.sandeep2425@gmail.com",       "admin123",  Role.ADMIN,  null);
            // One staff per department
            seedUser(userRepository, passwordEncoder, "Water Staff",       "water@civicsense.com",       "staff123",  Role.STAFF,  "Water Department");
            seedUser(userRepository, passwordEncoder, "Waste Staff",       "waste@civicsense.com",       "staff123",  Role.STAFF,  "Waste Management");
            seedUser(userRepository, passwordEncoder, "Electricity Staff", "electricity@civicsense.com", "staff123",  Role.STAFF,  "Electricity");
            seedUser(userRepository, passwordEncoder, "Transport Staff",   "transport@civicsense.com",   "staff123",  Role.STAFF,  "Transport");
            seedUser(userRepository, passwordEncoder, "Air Quality Staff", "airquality@civicsense.com",  "staff123",  Role.STAFF,  "Air Quality");
            seedUser(userRepository, passwordEncoder, "Maintenance Staff", "maintenance@civicsense.com", "staff123",  Role.STAFF,  "Maintenance");
            seedUser(userRepository, passwordEncoder, "General Staff",     "staff@civicsense.com",       "staff123",  Role.STAFF,  "General");

            log.info("=============================================");
            log.info("  CivicSense RUNNING on port 8080");
            log.info("  Admin  → sai.sandeep2425@gmail.com / admin123");
            log.info("  Staff  → water@civicsense.com / staff123  (Water Dept)");
            log.info("  Staff  → waste@civicsense.com / staff123  (Waste Dept)");
            log.info("  Staff  → electricity@civicsense.com       (Electricity)");
            log.info("  Staff  → transport@civicsense.com         (Transport)");
            log.info("  Staff  → staff@civicsense.com / staff123  (General)");
            log.info("=============================================");
        };
    }

    private void seedUser(UserRepository repo, PasswordEncoder enc,
                          String name, String email, String password, Role role, String department) {
        if (!repo.existsByEmail(email)) {
            User user = User.builder()
                    .name(name).email(email)
                    .password(enc.encode(password))
                    .role(role).department(department).build();
            repo.save(user);
        }
    }
}
