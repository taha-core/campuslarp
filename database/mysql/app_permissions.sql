-- Run as a MySQL administrator after creating campusly_app@localhost.
USE CampuslyDB;
GRANT SELECT, INSERT (fullName,email,username,passwordHash), UPDATE (fullName)
    ON CampuslyDB.Users TO 'campusly_app'@'localhost';
GRANT SELECT, INSERT ON CampuslyDB.ActivityLogs TO 'campusly_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON CampuslyDB.Students TO 'campusly_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON CampuslyDB.Departments TO 'campusly_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON CampuslyDB.Courses TO 'campusly_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON CampuslyDB.Enrollments TO 'campusly_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON CampuslyDB.AcademicEvents TO 'campusly_app'@'localhost';
