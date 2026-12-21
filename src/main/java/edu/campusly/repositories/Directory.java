package edu.campusly.repositories;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.util.*;

@Repository
public class Directory {
    private final JdbcTemplate db;
    private final SqlDialect dialect;
    public Directory(JdbcTemplate db, SqlDialect dialect) {
        this.db = db;
        this.dialect = dialect;
    }

    private static final String STUDENT = """
        SELECT s.*,d.name AS department,d.code AS departmentCode
        FROM Students s JOIN Departments d ON d.id=s.departmentId
        """;

    // Bind filter values. Sorting and pagination of the filtered set happen in the browser.
    public List<Map<String,Object>> students(String q, Integer departmentId, Integer semester,
                                              String section, String status) {
        String term = "%" + q.strip().replace("!","!!").replace("[","![").replace("%","!%").replace("_","!_") + "%";
        String sql = STUDENT + """
            WHERE (s.fullName LIKE ? ESCAPE '!' OR s.registrationNo LIKE ? ESCAPE '!'
              OR CONCAT('ST-',s.id) LIKE ? ESCAPE '!' OR CONCAT('',s.id) LIKE ? ESCAPE '!')
            """;
        var values = new ArrayList<Object>(List.of(term,term,term,term));
        if (departmentId!=null) { sql+=" AND s.departmentId=?"; values.add(departmentId); }
        if (semester!=null) { sql+=" AND s.semester=?"; values.add(semester); }
        if (!section.isBlank()) { sql+=" AND s.section=?"; values.add(section); }
        if (!status.isBlank()) { sql+=" AND s.status=?"; values.add(status); }
        return db.queryForList(sql+" ORDER BY s.createdAt DESC,s.id DESC",values.toArray());
    }

    public Map<String,Object> student(int id) {
        var row = db.queryForMap(STUDENT+" WHERE s.id=?",id);
        row.put("enrollments",db.queryForList("""
            SELECT e.*,c.code,c.name,c.credits FROM Enrollments e
            JOIN Courses c ON c.id=e.courseId WHERE e.studentId=? ORDER BY e.academicYear DESC,e.semester DESC
            """,id));
        return row;
    }

    public List<Map<String,Object>> departments() {
        return db.queryForList("""
            SELECT d.*,(SELECT COUNT(*) FROM Students s WHERE s.departmentId=d.id) AS students,
            (SELECT COUNT(*) FROM Courses c WHERE c.departmentId=d.id) AS courses
            FROM Departments d ORDER BY d.name
            """);
    }

    public List<Map<String,Object>> courses() {
        return db.queryForList("""
            SELECT c.*,d.name AS department,d.code AS departmentCode,
            (SELECT COUNT(*) FROM Enrollments e WHERE e.courseId=c.id AND e.status='Enrolled') AS enrolled
            FROM Courses c JOIN Departments d ON d.id=c.departmentId ORDER BY c.name
            """);
    }

    public List<Map<String,Object>> enrollments() {
        return db.queryForList("""
            SELECT e.*,s.fullName,s.registrationNo,c.name AS course,c.code,c.credits
            FROM Enrollments e JOIN Students s ON e.studentId=s.id
            JOIN Courses c ON c.id=e.courseId ORDER BY e.id DESC
            """);
    }

    public List<Map<String,Object>> events() {
        return db.queryForList("""
            SELECT id,title,kind,%s AS startsAt,location,description,createdBy
            FROM AcademicEvents ORDER BY startsAt,id
            """.formatted(dialect.eventTime()));
    }
}
