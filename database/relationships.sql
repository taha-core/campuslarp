USE CampuslyDB;
GO
SET XACT_ABORT ON;
BEGIN TRANSACTION;
ALTER TABLE dbo.Users ADD
 CONSTRAINT CK_user_role CHECK (role IN ('ADMIN','USER')),
 CONSTRAINT CK_bcrypt CHECK (LEN(passwordHash)=60 AND passwordHash LIKE '$2%');

ALTER TABLE dbo.Students ADD
 CONSTRAINT FK_student_department FOREIGN KEY(departmentId) REFERENCES dbo.Departments(id),
 CONSTRAINT CK_student_term CHECK (semester BETWEEN 1 AND 12),
 CONSTRAINT CK_student_dates CHECK (birthDate < admissionDate),
 CONSTRAINT CK_student_gender CHECK (gender IN ('Female','Male','Other','Prefer not to say')),
 CONSTRAINT CK_student_status CHECK (status IN ('Active','Inactive','Graduated'));

ALTER TABLE dbo.Courses ADD
 CONSTRAINT FK_course_department FOREIGN KEY(departmentId) REFERENCES dbo.Departments(id),
 CONSTRAINT CK_course_credits CHECK (credits BETWEEN 1 AND 6),
 CONSTRAINT CK_course_term CHECK (semester BETWEEN 1 AND 12);

-- Enrollments belong to a student. Other parents cannot be removed while referenced.
ALTER TABLE dbo.Enrollments ADD
 CONSTRAINT FK_enrollment_student FOREIGN KEY(studentId) REFERENCES dbo.Students(id) ON DELETE CASCADE,
 CONSTRAINT FK_enrollment_course FOREIGN KEY(courseId) REFERENCES dbo.Courses(id),
 CONSTRAINT CK_enrollment_term CHECK (semester BETWEEN 1 AND 12 AND academicYear BETWEEN 1900 AND 2200),
 CONSTRAINT CK_enrollment_state CHECK (status IN ('Pending','Enrolled','Completed','Dropped'));

ALTER TABLE dbo.AcademicEvents ADD
 CONSTRAINT FK_event_user FOREIGN KEY(createdBy) REFERENCES dbo.Users(id),
 CONSTRAINT CK_event_kind CHECK (kind IN ('Exam','Deadline','Workshop','Holiday','Other'));
ALTER TABLE dbo.ActivityLogs ADD
 CONSTRAINT FK_activity_user FOREIGN KEY(userId) REFERENCES dbo.Users(id),
 CONSTRAINT CK_metrics CHECK (metrics IS NULL OR ISJSON(metrics)=1);

CREATE INDEX IX_students_department ON dbo.Students(departmentId,semester,section);
CREATE INDEX IX_students_created ON dbo.Students(createdAt DESC);
CREATE INDEX IX_courses_department ON dbo.Courses(departmentId);
CREATE INDEX IX_enrollments_course ON dbo.Enrollments(courseId,status);
CREATE INDEX IX_events_time ON dbo.AcademicEvents(startsAt);
CREATE INDEX IX_activity_time ON dbo.ActivityLogs(createdAt DESC);
COMMIT;
GO
