-- Run once in an empty database. MySQL DDL commits each statement.
CREATE DATABASE IF NOT EXISTS CampuslyDB CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_ci;
USE CampuslyDB;

CREATE TABLE Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    username VARCHAR(32) NOT NULL UNIQUE,
    passwordHash VARCHAR(60) NOT NULL,
    role VARCHAR(12) NOT NULL DEFAULT 'USER',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT CK_user_role CHECK (role IN ('ADMIN','USER')),
    CONSTRAINT CK_bcrypt CHECK (CHAR_LENGTH(passwordHash)=60 AND passwordHash LIKE '$2%')
) ENGINE=InnoDB;

CREATE TABLE Departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(12) NOT NULL UNIQUE,
    head VARCHAR(100) NOT NULL,
    description VARCHAR(600) NOT NULL DEFAULT '',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE Students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(100) NOT NULL,
    fatherName VARCHAR(100) NOT NULL,
    birthDate DATE NOT NULL,
    gender VARCHAR(24) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    phone VARCHAR(24) NOT NULL,
    address VARCHAR(300) NOT NULL,
    registrationNo VARCHAR(32) NOT NULL UNIQUE,
    departmentId INT NOT NULL,
    program VARCHAR(100) NOT NULL,
    semester TINYINT NOT NULL,
    section VARCHAR(8) NOT NULL,
    admissionDate DATE NOT NULL,
    status VARCHAR(12) NOT NULL DEFAULT 'Active',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX IX_students_department (departmentId,semester,section),
    INDEX IX_students_created (createdAt DESC),
    CONSTRAINT FK_student_department FOREIGN KEY (departmentId) REFERENCES Departments(id),
    CONSTRAINT CK_student_term CHECK (semester BETWEEN 1 AND 12),
    CONSTRAINT CK_student_dates CHECK (birthDate < admissionDate),
    CONSTRAINT CK_student_gender CHECK (gender IN ('Female','Male','Other','Prefer not to say')),
    CONSTRAINT CK_student_status CHECK (status IN ('Active','Inactive','Graduated'))
) ENGINE=InnoDB;

CREATE TABLE Courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(16) NOT NULL UNIQUE,
    credits TINYINT NOT NULL,
    departmentId INT NOT NULL,
    semester TINYINT NOT NULL,
    description VARCHAR(600) NOT NULL DEFAULT '',
    active BIT(1) NOT NULL DEFAULT b'1',
    INDEX IX_courses_department (departmentId),
    CONSTRAINT FK_course_department FOREIGN KEY (departmentId) REFERENCES Departments(id),
    CONSTRAINT CK_course_credits CHECK (credits BETWEEN 1 AND 6),
    CONSTRAINT CK_course_term CHECK (semester BETWEEN 1 AND 12)
) ENGINE=InnoDB;

CREATE TABLE Enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    studentId INT NOT NULL,
    courseId INT NOT NULL,
    semester TINYINT NOT NULL,
    academicYear SMALLINT NOT NULL,
    status VARCHAR(12) NOT NULL DEFAULT 'Enrolled',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT UQ_enrollment UNIQUE (studentId,courseId,semester,academicYear),
    INDEX IX_enrollments_course (courseId,status),
    CONSTRAINT FK_enrollment_student FOREIGN KEY (studentId) REFERENCES Students(id) ON DELETE CASCADE,
    CONSTRAINT FK_enrollment_course FOREIGN KEY (courseId) REFERENCES Courses(id),
    CONSTRAINT CK_enrollment_term CHECK (semester BETWEEN 1 AND 12 AND academicYear BETWEEN 1900 AND 2200),
    CONSTRAINT CK_enrollment_state CHECK (status IN ('Pending','Enrolled','Completed','Dropped'))
) ENGINE=InnoDB;

CREATE TABLE AcademicEvents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    kind VARCHAR(16) NOT NULL,
    startsAt DATETIME NOT NULL,
    location VARCHAR(120) NOT NULL DEFAULT '',
    description VARCHAR(600) NOT NULL DEFAULT '',
    createdBy INT NOT NULL,
    INDEX IX_events_time (startsAt),
    CONSTRAINT FK_event_user FOREIGN KEY (createdBy) REFERENCES Users(id),
    CONSTRAINT CK_event_kind CHECK (kind IN ('Exam','Deadline','Workshop','Holiday','Other'))
) ENGINE=InnoDB;

CREATE TABLE ActivityLogs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    action VARCHAR(30) NOT NULL,
    entity VARCHAR(24) NOT NULL,
    detail VARCHAR(320) NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    metrics JSON NULL,
    INDEX IX_activity_time (createdAt DESC),
    CONSTRAINT FK_activity_user FOREIGN KEY (userId) REFERENCES Users(id)
) ENGINE=InnoDB;
