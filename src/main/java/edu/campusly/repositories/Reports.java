package edu.campusly.repositories;

import java.time.LocalDate;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class Reports {
    private final JdbcTemplate db;
    private final SqlDialect dialect;
    public Reports(JdbcTemplate db, SqlDialect dialect) {
        this.db = db;
        this.dialect = dialect;
    }

    public Map<String,Object> generate(LocalDate from, LocalDate to) {
        if (to.isBefore(from) || from.getYear()<1 || to.getYear()>9998)
            throw new IllegalArgumentException("Choose a valid registration date range.");
        // A single cohort definition keeps every chart on the same student population.
        String cohort = """
            WITH cohort AS (SELECT * FROM Students
                WHERE createdAt>=? AND createdAt<?)
            """;
        Map<String,Object> result = new LinkedHashMap<>();
        Map<String,String> queries = new LinkedHashMap<>();
        queries.put("departments","""
            SELECT d.name AS label,COUNT(s.id) AS amount FROM Departments d
            LEFT JOIN cohort s ON d.id=s.departmentId GROUP BY d.id,d.name ORDER BY amount DESC
            """);
        queries.put("semesters","SELECT semester AS label,COUNT(*) AS amount FROM cohort GROUP BY semester ORDER BY semester");
        queries.put("registrations","""
            SELECT %1$s AS label,COUNT(*) AS amount FROM cohort
            GROUP BY %1$s ORDER BY label
            """.formatted(dialect.registrationMonth()));
        queries.put("statuses","SELECT status AS label,COUNT(*) AS amount FROM cohort GROUP BY status ORDER BY status");
        queries.put("courses","""
            SELECT c.code AS label,COUNT(s.id) AS amount FROM Courses c
            LEFT JOIN Enrollments e ON e.courseId=c.id AND e.status='Enrolled'
            LEFT JOIN cohort s ON s.id=e.studentId GROUP BY c.code ORDER BY amount DESC
            """);
        queries.put("credits","""
            SELECT hours AS label, COUNT(*) AS amount FROM (
              SELECT s.id,COALESCE(SUM(c.credits),0) AS hours FROM cohort s
              LEFT JOIN Enrollments e ON e.studentId=s.id AND e.status='Enrolled'
              LEFT JOIN Courses c ON c.id=e.courseId GROUP BY s.id
            ) totals GROUP BY hours ORDER BY hours
            """);
        queries.forEach((name,query) -> result.put(name,db.queryForList(cohort+query,from,to.plusDays(1))));
        return result;
    }
}
