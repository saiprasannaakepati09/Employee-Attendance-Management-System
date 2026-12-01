
package com.attendance.attendance_management.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.attendance.attendance_management.entity.Attendance;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByAttendanceDate(LocalDate attendanceDate);

    List<Attendance> findByEmployeeId(Long employeeId);
    
    boolean existsByEmployeeIdAndAttendanceDate(
            Long employeeId, LocalDate attendanceDate);
    
    }

