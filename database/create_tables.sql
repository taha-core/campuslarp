USE CampuslyDB;
GO
SET XACT_ABORT ON;
BEGIN TRANSACTION;

CREATE TABLE dbo.Users (
 id int IDENTITY PRIMARY KEY,
 fullName nvarchar(100) NOT NULL,
 email nvarchar(254) NOT NULL UNIQUE,
 username varchar(32) NOT NULL UNIQUE,
 passwordHash varchar(60) NOT NULL,
 role varchar(12) NOT NULL DEFAULT 'USER',
 createdAt datetime2(0) NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE dbo.Departments (
 id int IDENTITY PRIMARY KEY,
 name nvarchar(100) NOT NULL UNIQUE,
 code varchar(12) NOT NULL UNIQUE,
 head nvarchar(100) NOT NULL,
 description nvarchar(600) NOT NULL DEFAULT '',
 createdAt datetime2(0) NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE dbo.Students (
 id int IDENTITY PRIMARY KEY,
 fullName nvarchar(100) NOT NULL,
 fatherName nvarchar(100) NOT NULL,
 birthDate date NOT NULL,
 gender varchar(24) NOT NULL,
 email nvarchar(254) NOT NULL UNIQUE,
 phone varchar(24) NOT NULL,
 address nvarchar(300) NOT NULL,
 registrationNo varchar(32) NOT NULL UNIQUE,
 departmentId int NOT NULL,
 program nvarchar(100) NOT NULL,
 semester tinyint NOT NULL,
 section varchar(8) NOT NULL,
 admissionDate date NOT NULL,
 status varchar(12) NOT NULL DEFAULT 'Active',
 createdAt datetime2(0) NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE dbo.Courses (
 id int IDENTITY PRIMARY KEY,
 name nvarchar(100) NOT NULL,
 code varchar(16) NOT NULL UNIQUE,
 credits tinyint NOT NULL,
 departmentId int NOT NULL,
 semester tinyint NOT NULL,
 description nvarchar(600) NOT NULL DEFAULT '',
 active bit NOT NULL DEFAULT 1
);

CREATE TABLE dbo.Enrollments (
 id int IDENTITY PRIMARY KEY,
 studentId int NOT NULL,
 courseId int NOT NULL,
 semester tinyint NOT NULL,
 academicYear smallint NOT NULL, -- year in which the academic session starts
 status varchar(12) NOT NULL DEFAULT 'Enrolled',
 createdAt datetime2(0) NOT NULL DEFAULT SYSDATETIME(),
 CONSTRAINT UQ_enrollment UNIQUE(studentId, courseId, semester, academicYear)
);

CREATE TABLE dbo.AcademicEvents (
 id int IDENTITY PRIMARY KEY,
 title nvarchar(120) NOT NULL,
 kind varchar(16) NOT NULL,
 startsAt datetime2(0) NOT NULL,
 location nvarchar(120) NOT NULL DEFAULT '',
 description nvarchar(600) NOT NULL DEFAULT '',
 createdBy int NOT NULL
);

CREATE TABLE dbo.ActivityLogs (
 id int IDENTITY PRIMARY KEY,
 userId int NOT NULL,
 action varchar(30) NOT NULL,
 entity varchar(24) NOT NULL,
 detail nvarchar(320) NOT NULL,
 createdAt datetime2(0) NOT NULL DEFAULT SYSDATETIME(),
 -- Counts observed at this instant. Never used as the source of live totals.
 metrics nvarchar(512) NULL
);
COMMIT;
GO
