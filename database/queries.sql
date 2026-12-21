USE CampuslyDB;
GO
SELECT s.registrationNo,s.fullName,d.name
FROM dbo.Students s INNER JOIN dbo.Departments d ON s.departmentId=d.id
WHERE s.fullName LIKE N'A%' AND semester BETWEEN 1 AND 8 ORDER BY s.fullName;

SELECT d.name,COUNT(s.id) AS students,MIN(s.admissionDate) AS firstAdmission,MAX(s.admissionDate) AS latest
FROM dbo.Departments d LEFT JOIN dbo.Students s ON s.departmentId=d.id
GROUP BY d.id,d.name HAVING COUNT(s.id)>=2 ORDER BY students DESC;

SELECT s.fullName,COUNT(c.id) AS courseCount,SUM(c.credits) AS totalCredits,AVG(CAST(c.credits AS decimal(5,2))) AS averageCredits
FROM dbo.Students s JOIN dbo.Enrollments e ON e.studentId=s.id
JOIN dbo.Courses c ON e.courseId=c.id WHERE e.status='Enrolled'
GROUP BY s.id,s.fullName ORDER BY totalCredits DESC;

-- Practice without committing a change.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
INSERT INTO dbo.Departments(name,code,head) VALUES('Practice Department','DEMO-XYZ','Example Head');
DECLARE @id int=SCOPE_IDENTITY();
UPDATE dbo.Departments SET head='Updated Head' WHERE id=@id;
SELECT * FROM dbo.Departments WHERE id=@id;
DELETE FROM dbo.Departments WHERE id=@id;
ROLLBACK;
GO
