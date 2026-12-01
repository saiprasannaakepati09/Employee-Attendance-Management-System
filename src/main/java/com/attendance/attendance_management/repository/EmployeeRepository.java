
package com.attendance.attendance_management.repository;

import com.attendance.attendance_management.entity.Employee;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

	List<Employee> findByActiveTrue();
}
