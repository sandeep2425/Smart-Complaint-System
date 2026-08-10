package com.project.repository;

import com.project.entity.Complaint;
import com.project.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByUserOrderByCreatedAtDesc(User user);
    List<Complaint> findByDepartmentOrderByCreatedAtDesc(String department);
    List<Complaint> findByAssignedToOrderByCreatedAtDesc(User assignedTo);
    List<Complaint> findBySourceOrderByCreatedAtDesc(String source);
    List<Complaint> findByStatusOrderByCreatedAtDesc(String status);
    List<Complaint> findByPriorityAndStatus(String priority, String status);

    // General complaints (category=General) OR department matches staff's department
    @Query("SELECT c FROM Complaint c WHERE c.department = :dept OR c.department = 'General' ORDER BY c.createdAt DESC")
    List<Complaint> findByDepartmentOrGeneral(@Param("dept") String department);
}
