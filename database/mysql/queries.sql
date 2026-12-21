USE CampuslyDB;

SELECT s.registrationNo,s.fullName,d.name
FROM Students s INNER JOIN Departments d ON s.departmentId=d.id
WHERE s.fullName LIKE 'A%' AND semester BETWEEN 1 AND 8 ORDER BY s.fullName;

SELECT d.name,COUNT(s.id) AS students,MIN(s.admissionDate) AS firstAdmission,MAX(s.admissionDate) AS latest
FROM Departments d LEFT JOIN Students s ON s.departmentId=d.id
GROUP BY d.id,d.name HAVING COUNT(s.id)>=2 ORDER BY students DESC;

SELECT s.fullName,COUNT(c.id) AS courseCount,SUM(c.credits) AS totalCredits,AVG(CAST(c.credits AS decimal(5,2))) AS averageCredits
FROM Students s JOIN Enrollments e ON e.studentId=s.id
JOIN Courses c ON e.courseId=c.id WHERE e.status='Enrolled'
GROUP BY s.id,s.fullName ORDER BY totalCredits DESC;

-- Practice without committing a change.
START TRANSACTION;
INSERT INTO Departments(name,code,head) VALUES('Practice Department','DEMO-XYZ','Example Head');
SET @id=LAST_INSERT_ID();
UPDATE Departments SET head='Updated Head' WHERE id=@id;
SELECT * FROM Departments WHERE id=@id;
DELETE FROM Departments WHERE id=@id;
ROLLBACK;
