package edu.campusly.repositories;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** SQL fragments that differ between the MySQL and SQL Server JDBC drivers. */
@Component
public class SqlDialect {
    private final boolean mysql;

    public SqlDialect(@Value("${spring.datasource.url}") String url) {
        mysql = url.startsWith("jdbc:mysql:");
        if (!mysql && !url.startsWith("jdbc:sqlserver:"))
            throw new IllegalArgumentException("Expected a MySQL or SQL Server JDBC URL.");
    }

    String daysAgo(int days) {
        return mysql ? "DATE_SUB(CURRENT_TIMESTAMP, INTERVAL "+days+" DAY)"
                     : "DATEADD(day,-"+days+",SYSDATETIME())";
    }

    String firstRow() {
        return mysql ? "LIMIT 1" : "OFFSET 0 ROWS FETCH NEXT 1 ROWS ONLY";
    }

    String metricsJson(String counts) {
        if (!mysql) return counts + " FOR JSON PATH,WITHOUT_ARRAY_WRAPPER";
        return """
            SELECT JSON_OBJECT('students',students,'departments',departments,'courses',courses,
                               'registrations',registrations,'pending',pending)
            FROM (%s) totals
            """.formatted(counts);
    }

    String registrationMonth() {
        return mysql ? "DATE_FORMAT(createdAt,'%Y-%m')" : "CONVERT(char(7),createdAt,126)";
    }

    String eventTime() {
        return mysql ? "DATE_FORMAT(startsAt,'%Y-%m-%dT%H:%i:%s')" : "CONVERT(varchar(19),startsAt,126)";
    }

    // Read the label and lock the row until the surrounding delete transaction ends.
    public String lockById(String table, String column) {
        return "SELECT "+column+" FROM "+table+
            (mysql ? " WHERE id=? FOR UPDATE" : " WITH (UPDLOCK) WHERE id=?");
    }
}
