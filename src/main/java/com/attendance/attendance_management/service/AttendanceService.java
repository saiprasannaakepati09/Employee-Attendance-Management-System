
package com.attendance.attendance_management.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.attendance.attendance_management.entity.Attendance;
import com.attendance.attendance_management.entity.AttendanceStatus;
import com.attendance.attendance_management.entity.Employee;
import com.attendance.attendance_management.repository.AttendanceRepository;
import com.attendance.attendance_management.repository.EmployeeRepository;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            EmployeeRepository employeeRepository) {

        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
    }

    public Attendance markAttendance(
            Long employeeId,
            LocalDate attendanceDate,
            AttendanceStatus status) {

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        boolean alreadyMarked =
                attendanceRepository.existsByEmployeeIdAndAttendanceDate(
                        employeeId, attendanceDate);

        if (alreadyMarked) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Attendance already marked for this employee today");
        }

        Attendance attendance =
                new Attendance(attendanceDate, status, employee);

        return attendanceRepository.save(attendance);
    }

    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    public List<Attendance> getAttendanceByEmployee(Long employeeId) {
        return attendanceRepository.findByEmployeeId(employeeId);
    }

    public List<Attendance> getAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date);
    }
}
