package com.project.repository;

import com.project.entity.Role;
import com.project.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRole(Role role);
    List<User> findByDepartment(String department);
    Optional<User> findFirstByRoleAndDepartment(Role role, String department);

    @Query("SELECT DISTINCT u.department FROM User u WHERE u.department IS NOT NULL AND u.department != ''")
    List<String> findDistinctDepartments();
}
