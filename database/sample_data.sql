-- Optional. Run once AFTER creating your first administrator.
USE CampuslyDB;
GO
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @admin int = (SELECT MIN(id) FROM dbo.Users WHERE role='ADMIN');
IF @admin IS NULL THROW 51000, 'Create an administrator first.', 1;
IF EXISTS (SELECT 1 FROM dbo.Departments) OR EXISTS (SELECT 1 FROM dbo.Students)
 THROW 51001, 'Sample data requires empty academic tables.', 1;

INSERT dbo.Departments (name,code,head,description) VALUES
 ('Artificial Intelligence','AI','Dr. Sara Khan','Machine learning and intelligent systems'),
 ('Computer Science','CS','Dr. Zain Ali','Algorithms, computing and systems'),
 ('Software Engineering','SE','Dr. Hina Mir','Software design, development and testing'),
 ('Data Science','DS','Dr. Akbar Noor','Statistics, analysis and visualization'),
 ('Business Administration','BBA','Dr. Rida Shah','Strategy, economics and management'),
 ('Cyber Security','CY','Dr. Saad Aziz','Secure networks and applications');

INSERT dbo.Courses (name,code,credits,departmentId,semester,description)
SELECT c.title,c.code,c.credits,d.id,c.term,c.info
FROM (VALUES
 ('Programming Fundamentals','CS101',4,'CS',1,'Algorithms and programming in Java'),
 ('Introduction to Computing','AI101',3,'AI',1,'Computers and representations'),
 ('Applied Physics','SE102',3,'SE',1,'Physics for engineers'),
 ('Calculus','DS102',3,'DS',1,'Limits and derivatives'),
 ('English','BA101',2,'BBA',1,'Academic writing'),
 ('Database Management Systems','CS203',4,'CS',3,'Relational design and SQL'),
 ('Network Security','CY201',3,'CY',3,'Defending networks'),
 ('Machine Learning','AI306',4,'AI',5,'Training and evaluating models'),
 ('Data Visualization','DS204',3,'DS',4,'Visual communication'),
 ('Financial Accounting','BA105',3,'BBA',2,'Principles of accounting'),
 ('Software Design','SE301',3,'SE',5,'Design patterns and architecture'),
 ('Computer Networks','CY103',3,'CY',2,'Protocols and routing')
) c(title,code,credits,dept,term,info)
INNER JOIN dbo.Departments d ON d.code=c.dept;

-- Deliberately fictional. Dates are relative to the day of the demonstration.
INSERT dbo.Students(fullName,fatherName,birthDate,gender,email,phone,address,
 registrationNo,departmentId,program,semester,section,admissionDate,status,createdAt)
SELECT s.person,s.father,DATEADD(day,n*23,CONVERT(date,'20020101')),s.gender,
 CONCAT('student',n,'@example.org'),CONCAT('0300000',1000+n),
 CONCAT(n,' Example Road, Karachi'), CONCAT('DEMO-',1000+n), d.id,
 CASE WHEN d.code='BBA' THEN 'BBA' ELSE CONCAT('BS ',d.name) END,
 1+n%8,CHAR(65+n%3),CAST(t.stamp AS date),
 CASE WHEN n%11=0 THEN 'Inactive' WHEN n%17=0 THEN 'Graduated' ELSE 'Active' END,t.stamp
FROM (VALUES
 (1,'Amina Shah','Waseem Shah','Female','CS'),
 (2,'Zain Hassan','Javed Hassan','Male','AI'),
 (3,'Sara Mir','Karim Mir','Female','SE'),
 (4,'Ahmed Sheikh','Ahsan Sheikh','Male','CS'),
 (5,'Hiba Khan','Sohail Khan','Female','DS'),
 (6,'Bilal Iqbal','Waseem Iqbal','Male','BBA'),
 (7,'Hassan Ahmed','Javed Ahmed','Female','CY'),
 (8,'Ayla Malik','Karim Malik','Male','CS'),
 (9,'Dania Qureshi','Ahsan Qureshi','Female','AI'),
 (10,'Omar Siddiqui','Sohail Siddiqui','Male','DS'),
 (11,'Zoya Raza','Waseem Raza','Female','SE'),
 (12,'Imran Ali','Javed Ali','Male','BBA'),
 (13,'Aisha Abbas','Karim Abbas','Female','AI'),
 (14,'Sami Aziz','Ahsan Aziz','Male','CS'),
 (15,'Laiba Haider','Sohail Haider','Female','AI'),
 (16,'Ali Shah','Waseem Shah','Male','SE'),
 (17,'Eman Hassan','Javed Hassan','Female','CS'),
 (18,'Asad Mir','Karim Mir','Male','DS'),
 (19,'Maya Sheikh','Ahsan Sheikh','Female','BBA'),
 (20,'Faris Khan','Sohail Khan','Male','CY'),
 (21,'Sana Iqbal','Waseem Iqbal','Female','CS'),
 (22,'Danish Ahmed','Javed Ahmed','Male','AI'),
 (23,'Noor Malik','Karim Malik','Female','DS'),
 (24,'Mustafa Qureshi','Ahsan Qureshi','Male','SE'),
 (25,'Fiza Siddiqui','Sohail Siddiqui','Female','BBA'),
 (26,'Hamza Raza','Waseem Raza','Male','AI'),
 (27,'Hania Ali','Javed Ali','Female','CS'),
 (28,'Saad Abbas','Karim Abbas','Male','AI'),
 (29,'Aliya Aziz','Ahsan Aziz','Female','SE'),
 (30,'Talha Haider','Sohail Haider','Male','CS'),
 (31,'Iqra Shah','Waseem Shah','Female','DS'),
 (32,'Rayyan Hassan','Javed Hassan','Male','BBA'),
 (33,'Maryam Mir','Karim Mir','Female','CY'),
 (34,'Sameer Sheikh','Ahsan Sheikh','Male','CS'),
 (35,'Zara Khan','Sohail Khan','Female','AI'),
 (36,'Yusuf Iqbal','Waseem Iqbal','Male','DS'),
 (37,'Rida Ahmed','Javed Ahmed','Female','SE'),
 (38,'Ibrahim Malik','Karim Malik','Male','BBA'),
 (39,'Sofia Qureshi','Ahsan Qureshi','Female','AI'),
 (40,'Amir Siddiqui','Sohail Siddiqui','Male','CS'),
 (41,'Maha Raza','Waseem Raza','Female','AI'),
 (42,'Raza Ali','Javed Ali','Male','SE'),
 (43,'Kiran Abbas','Karim Abbas','Female','CS'),
 (44,'Nabeel Aziz','Ahsan Aziz','Male','DS'),
 (45,'Mehak Haider','Sohail Haider','Female','BBA'),
 (46,'Zubair Shah','Waseem Shah','Male','CY'),
 (47,'Fatima Hassan','Javed Hassan','Female','CS'),
 (48,'Umair Mir','Karim Mir','Male','AI'),
 (49,'Alina Sheikh','Ahsan Sheikh','Female','DS'),
 (50,'Usman Khan','Sohail Khan','Male','SE'),
 (51,'Nadia Iqbal','Waseem Iqbal','Female','BBA'),
 (52,'Arham Ahmed','Javed Ahmed','Male','AI'),
 (53,'Mina Malik','Karim Malik','Female','CS'),
 (54,'Azlan Qureshi','Ahsan Qureshi','Male','AI'),
 (55,'Saira Siddiqui','Sohail Siddiqui','Female','SE'),
 (56,'Owais Raza','Waseem Raza','Male','CS'),
 (57,'Farah Ali','Javed Ali','Female','DS'),
 (58,'Rohan Abbas','Karim Abbas','Male','BBA'),
 (59,'Maira Aziz','Ahsan Aziz','Female','CY'),
 (60,'Shayan Haider','Sohail Haider','Male','CS')
) s(n,person,father,gender,dept)
JOIN dbo.Departments d ON s.dept=d.code
CROSS APPLY (SELECT DATEADD(hour,-(n*n*2+n),SYSDATETIME())) t(stamp);

INSERT dbo.Enrollments(studentId,courseId,semester,academicYear,status)
SELECT s.id,c.id,s.semester,YEAR(s.admissionDate),
 CASE WHEN s.status='Graduated' THEN 'Completed' WHEN s.id%7=0 THEN 'Pending' ELSE 'Enrolled' END
FROM dbo.Students s JOIN dbo.Courses c ON c.departmentId=s.departmentId;

INSERT dbo.AcademicEvents(title,kind,startsAt,location,description,createdBy)
SELECT title,kind,DATEADD(hour,h,DATEADD(day,n,CAST(CAST(GETDATE() AS date) AS datetime2))),place,info,@admin
FROM (VALUES ('Design lab','Workshop',1,10,'Studio 2','Bring a sketchbook'),
 ('Calculus midterm','Exam',3,9,'Hall A','Chapters 1 to 4'),
 ('Database project','Deadline',6,17,'Online','Upload your final report'),
 ('Student showcase','Other',10,12,'Atrium','Open to all programs'),
 ('English final','Exam',18,11,'Hall B','Written examination')) x(title,kind,n,h,place,info);
INSERT dbo.ActivityLogs(userId,action,entity,detail)
VALUES (@admin,'Imported','Sample data','60 fictional students and academic records');
COMMIT;
GO
