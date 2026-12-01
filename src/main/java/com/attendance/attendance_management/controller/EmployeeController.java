
package com.attendance.attendance_management.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.attendance.attendance_management.entity.Employee;
import com.attendance.attendance_management.service.EmployeeService;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @PostMapping
    public Employee addEmployee(@RequestBody Employee employee) {
        return employeeService.saveEmployee(employee);
    }

    @GetMapping
    public List<Employee> getAllEmployees() {
        return employeeService.getAllEmployees();
    }

    @GetMapping("/{id}")
    public Employee getEmployeeById(@PathVariable Long id) {
        return employeeService.getEmployeeById(id);
    }

    @DeleteMapping("/{id}")
    public void deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
    }
    @PutMapping("/{id}")
    public Employee updateEmployee(
            @PathVariable Long id,
            @RequestBody Employee employee) {

        employee.setId(id);
        return employeeService.saveEmployee(employee);
    }
    @PatchMapping("/{id}/deactivate")
    public Employee deactivateEmployee(@PathVariable Long id) {
        return employeeService.deactivateEmployee(id);
    }

    @PatchMapping("/{id}/reactivate")
    public Employee reactivateEmployee(@PathVariable Long id) {
        return employeeService.reactivateEmployee(id);
    }
}
