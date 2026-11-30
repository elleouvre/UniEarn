package com.csit321g6.TSK.UniEarn.config;

import com.csit321g6.TSK.UniEarn.model.Role;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public AdminSeeder(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       @Value("${app.admin.email}") String adminEmail,
                       @Value("${app.admin.password}") String adminPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        try {
            if (userRepository.existsByRole(Role.ADMIN)) {
                return;
            }
            String email = adminEmail.trim().toLowerCase();
            if (userRepository.existsByEmail(email)) {
                log.warn("Admin email {} is already used by a non-admin account; no admin was created.", email);
                return;
            }
            User admin = new User();
            admin.setName("UniEarn Admin");
            admin.setEmail(email);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
            log.info("Admin account created: {}", email);
        } catch (Exception e) {
            // Never stop the app because of this. Most likely cause: Step 0 (the SQL fix) was not run.
            log.error("Could not create the admin account: {}", e.getMessage());
        }
    }
}