-- Create a SQL login named campusly_app in SSMS first. Use a unique password.
USE CampuslyDB;
GO
IF USER_ID('campusly_app') IS NULL
    CREATE USER campusly_app FOR LOGIN campusly_app;
GO
GRANT SELECT, INSERT ON dbo.Users TO campusly_app;
GRANT UPDATE ON dbo.Users (fullName) TO campusly_app;
GRANT SELECT, INSERT ON dbo.ActivityLogs TO campusly_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.Students TO campusly_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.Departments TO campusly_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.Courses TO campusly_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.Enrollments TO campusly_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.AcademicEvents TO campusly_app;
GO
