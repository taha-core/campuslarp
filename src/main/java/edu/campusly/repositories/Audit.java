package edu.campusly.repositories;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.util.*;

@Repository
public class Audit {
    // A registration means a student row created in the last 30 days.
    private final String counts;
    private final JdbcTemplate db;
    private final SqlDialect sql;

    public Audit(JdbcTemplate db, SqlDialect sql) {
        this.db = db;
        this.sql = sql;
        counts = """
        SELECT (SELECT COUNT(*) FROM Students) AS students,
               (SELECT COUNT(*) FROM Departments) AS departments,
               (SELECT COUNT(*) FROM Courses WHERE active=1) AS courses,
               (SELECT COUNT(*) FROM Students WHERE createdAt>=%s) AS registrations,
               (SELECT COUNT(*) FROM Enrollments WHERE status='Pending') AS pending
        """.formatted(sql.daysAgo(30));
    }

    public void record(String email, String action, String entity, String detail) {
        db.update("INSERT INTO ActivityLogs(userId,action,entity,detail,metrics) SELECT id,?,?,?,(" +
            sql.metricsJson(counts) + ") FROM Users WHERE email=?",
            action,entity,detail,email);
    }

    public Map<String,Object> dashboard() {
        var result = new HashMap<String,Object>();
        result.put("current",db.queryForMap(counts));
        // Only show changes when a real earlier observation exists.
        var previous = db.queryForList("""
            SELECT metrics,createdAt FROM ActivityLogs
            WHERE metrics IS NOT NULL AND createdAt<=%s
            ORDER BY createdAt DESC,id DESC %s
            """.formatted(sql.daysAgo(30),sql.firstRow()));
        if (!previous.isEmpty()) result.put("previous",previous.get(0));
        result.put("priorRegistrations",db.queryForObject("""
            SELECT COUNT(*) FROM Students WHERE createdAt>=%s AND createdAt<%s
            """.formatted(sql.daysAgo(60),sql.daysAgo(30)), Integer.class));
        return result;
    }

    public List<Map<String,Object>> history(String email, boolean admin) {
        return db.queryForList("""
            SELECT l.id,l.action,l.entity,l.detail,l.createdAt,u.fullName AS actor
            FROM ActivityLogs l JOIN Users u ON u.id=l.userId
            WHERE ?=1 OR u.email=? ORDER BY l.createdAt DESC,l.id DESC
            """,admin?1:0,email);
    }
}
