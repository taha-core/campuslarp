USE CampuslyDB;
SELECT DATABASE() AS dbName, VERSION() AS serverVersion, CURRENT_USER() AS connectedAs;
SHOW TABLES;
SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL;
SELECT (SELECT COUNT(*) FROM Users) AS accounts,
       (SELECT COUNT(*) FROM Departments) AS departments,
       (SELECT COUNT(*) FROM Students) AS students,
       (SELECT COUNT(*) FROM Courses) AS courses,
       (SELECT COUNT(*) FROM Enrollments) AS enrollments,
       (SELECT COUNT(*) FROM AcademicEvents) AS events,
       (SELECT COUNT(*) FROM ActivityLogs) AS activity;
