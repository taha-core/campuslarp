USE CampuslyDB;
GO
SELECT DB_NAME() AS dbName, SERVERPROPERTY('ProductMajorVersion') AS majorVersion; -- expect 16
SELECT id,fullName,email,username,role,createdAt,LEFT(passwordHash,4) AS hashPrefix FROM dbo.Users;
SELECT * FROM dbo.Students;
SELECT * FROM dbo.Departments;
SELECT * FROM dbo.Courses;
SELECT * FROM dbo.Enrollments;
SELECT * FROM dbo.AcademicEvents;
SELECT * FROM dbo.ActivityLogs;
SELECT name,is_disabled,is_not_trusted FROM sys.foreign_keys;
DBCC CHECKCONSTRAINTS WITH ALL_CONSTRAINTS;
-- Replace the registration number with the one you entered.
SELECT s.*,d.name AS department FROM dbo.Students s JOIN dbo.Departments d ON d.id=s.departmentId
WHERE s.registrationNo='TEST-901';
GO
