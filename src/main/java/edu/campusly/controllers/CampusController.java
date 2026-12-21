package edu.campusly.controllers;

import edu.campusly.models.Forms.*;
import edu.campusly.repositories.*;
import edu.campusly.security.Accounts;
import edu.campusly.services.Registrar;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class CampusController {
    private final Directory directory;
    private final Audit audit;
    private final Reports reports;
    private final Registrar registrar;

    public CampusController(Directory directory, Audit audit, Reports reports, Registrar registrar) {
        this.directory=directory;
        this.audit=audit;
        this.reports=reports;
        this.registrar=registrar;
    }

    @GetMapping("/dashboard")
    public Map<String,Object> dashboard() { return audit.dashboard(); }

    @GetMapping("/reports")
    public Map<String,Object> reports(@RequestParam(defaultValue="1900-01-01") LocalDate from,
                                      @RequestParam(required=false) LocalDate to) {
        return reports.generate(from,to==null ? LocalDate.now() : to);
    }

    @GetMapping("/activity")
    public List<Map<String,Object>> activity(Authentication auth) {
        return audit.history(auth.getName(),Accounts.admin(auth));
    }

    @GetMapping("/students")
    public List<Map<String,Object>> students(@RequestParam(defaultValue="") String q,
            @RequestParam(required=false) Integer departmentId, @RequestParam(required=false) Integer semester,
            @RequestParam(defaultValue="") String section, @RequestParam(defaultValue="") String status) {
        return directory.students(q,departmentId,semester,section,status);
    }

    @GetMapping("/students/{id}")
    public Map<String,Object> student(@PathVariable int id) { return directory.student(id); }

    @PostMapping("/students")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Integer> addStudent(@Valid @RequestBody Student form, Authentication auth) {
        return Map.of("id",registrar.student(null,form,auth.getName()));
    }

    @PutMapping("/students/{id}")
    public Map<String,Integer> editStudent(@PathVariable int id, @Valid @RequestBody Student form, Authentication auth) {
        return Map.of("id",registrar.student(id,form,auth.getName()));
    }

    @GetMapping("/departments")
    public List<Map<String,Object>> departments() { return directory.departments(); }

    @PostMapping("/departments")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Integer> addDepartment(@Valid @RequestBody Department form, Authentication auth) {
        return Map.of("id",registrar.department(null,form,auth.getName()));
    }

    @PutMapping("/departments/{id}")
    public Map<String,Integer> editDepartment(@PathVariable int id, @Valid @RequestBody Department form, Authentication auth) {
        return Map.of("id",registrar.department(id,form,auth.getName()));
    }

    @GetMapping("/courses")
    public List<Map<String,Object>> courses() { return directory.courses(); }

    @PostMapping("/courses")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Integer> addCourse(@Valid @RequestBody Course form, Authentication auth) {
        return Map.of("id",registrar.course(null,form,auth.getName()));
    }

    @PutMapping("/courses/{id}")
    public Map<String,Integer> editCourse(@PathVariable int id, @Valid @RequestBody Course form, Authentication auth) {
        return Map.of("id",registrar.course(id,form,auth.getName()));
    }

    @GetMapping("/events")
    public List<Map<String,Object>> events() { return directory.events(); }

    @PostMapping("/events")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Integer> addEvent(@Valid @RequestBody Event form, Authentication auth) {
        return Map.of("id",registrar.event(null,form,auth.getName()));
    }

    @PutMapping("/events/{id}")
    public Map<String,Integer> editEvent(@PathVariable int id, @Valid @RequestBody Event form, Authentication auth) {
        return Map.of("id",registrar.event(id,form,auth.getName()));
    }

    @GetMapping("/enrollments")
    public List<Map<String,Object>> enrollments() { return directory.enrollments(); }

    @PostMapping("/enrollments")
    @ResponseStatus(HttpStatus.CREATED)
    public void enroll(@Valid @RequestBody Enrollment form, Authentication auth) {
        registrar.enroll(form,auth.getName());
    }

    @PutMapping("/enrollments/{id}")
    public void status(@PathVariable int id, @Valid @RequestBody State form, Authentication auth) {
        registrar.status(id,form.status(),auth.getName());
    }

    @DeleteMapping("/{type}/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable String type, @PathVariable int id, Authentication auth) {
        registrar.delete(type,id,auth.getName());
    }
}
