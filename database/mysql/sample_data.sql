-- Optional demo data. Run as the schema administrator after promoting your portal account.
USE CampuslyDB;
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS campuslarp_load_demo()
BEGIN
  DECLARE admin_id INT;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;
  START TRANSACTION;
  SELECT MIN(id) INTO admin_id FROM Users WHERE role='ADMIN';
  IF admin_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Create a portal administrator first.';
  END IF;
  IF EXISTS (SELECT 1 FROM Departments) OR EXISTS (SELECT 1 FROM Students)
     OR EXISTS (SELECT 1 FROM AcademicEvents) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Sample data requires empty academic tables.';
  END IF;

  INSERT INTO Departments (name,code,head,description) VALUES
   ('Artificial Intelligence','AI','Dr. Sara Khan','Machine learning and intelligent systems'),
   ('Computer Science','CS','Dr. Zain Ali','Algorithms, computing and systems'),
   ('Software Engineering','SE','Dr. Hina Mir','Software design, development and testing'),
   ('Data Science','DS','Dr. Akbar Noor','Statistics, analysis and visualization'),
   ('Business Administration','BBA','Dr. Rida Shah','Strategy, economics and management'),
   ('Cyber Security','CY','Dr. Saad Aziz','Secure networks and applications');

  INSERT INTO Courses (name,code,credits,departmentId,semester,description)
  SELECT c.title,c.code,c.credits,d.id,c.term,c.info
  FROM (VALUES
   ROW('Programming Fundamentals','CS101',4,'CS',1,'Algorithms and programming in Java'),
   ROW('Introduction to Computing','AI101',3,'AI',1,'Computers and representations'),
   ROW('Applied Physics','SE102',3,'SE',1,'Physics for engineers'),
   ROW('Calculus','DS102',3,'DS',1,'Limits and derivatives'),
   ROW('English','BA101',2,'BBA',1,'Academic writing'),
   ROW('Database Management Systems','CS203',4,'CS',3,'Relational design and SQL'),
   ROW('Network Security','CY201',3,'CY',3,'Defending networks'),
   ROW('Machine Learning','AI306',4,'AI',5,'Training and evaluating models'),
   ROW('Data Visualization','DS204',3,'DS',4,'Visual communication'),
   ROW('Financial Accounting','BA105',3,'BBA',2,'Principles of accounting'),
   ROW('Software Design','SE301',3,'SE',5,'Design patterns and architecture'),
   ROW('Computer Networks','CY103',3,'CY',2,'Protocols and routing')
  ) AS c(title,code,credits,dept,term,info)
  INNER JOIN Departments d ON d.code=c.dept;

  -- Deliberately fictional. Dates are relative to the day of the demonstration.
  INSERT INTO Students(fullName,fatherName,birthDate,gender,email,phone,address,
   registrationNo,departmentId,program,semester,section,admissionDate,status,createdAt)
  SELECT s.person,s.father,DATE_ADD('2002-01-01', INTERVAL (n*23) DAY),s.gender,
   CONCAT('student',n,'@example.org'),CONCAT('0300000',1000+n),
   CONCAT(n,' Example Road, Karachi'), CONCAT('DEMO-',1000+n), d.id,
   CASE WHEN d.code='BBA' THEN 'BBA' ELSE CONCAT('BS ',d.name) END,
   1+n%8,CHAR(65+n%3),CAST(t.stamp AS date),
   CASE WHEN n%11=0 THEN 'Inactive' WHEN n%17=0 THEN 'Graduated' ELSE 'Active' END,t.stamp
  FROM (VALUES
   ROW(1,'Amina Shah','Waseem Shah','Female','CS'),
   ROW(2,'Zain Hassan','Javed Hassan','Male','AI'),
   ROW(3,'Sara Mir','Karim Mir','Female','SE'),
   ROW(4,'Ahmed Sheikh','Ahsan Sheikh','Male','CS'),
   ROW(5,'Hiba Khan','Sohail Khan','Female','DS'),
   ROW(6,'Bilal Iqbal','Waseem Iqbal','Male','BBA'),
   ROW(7,'Hassan Ahmed','Javed Ahmed','Female','CY'),
   ROW(8,'Ayla Malik','Karim Malik','Male','CS'),
   ROW(9,'Dania Qureshi','Ahsan Qureshi','Female','AI'),
   ROW(10,'Omar Siddiqui','Sohail Siddiqui','Male','DS'),
   ROW(11,'Zoya Raza','Waseem Raza','Female','SE'),
   ROW(12,'Imran Ali','Javed Ali','Male','BBA'),
   ROW(13,'Aisha Abbas','Karim Abbas','Female','AI'),
   ROW(14,'Sami Aziz','Ahsan Aziz','Male','CS'),
   ROW(15,'Laiba Haider','Sohail Haider','Female','AI'),
   ROW(16,'Ali Shah','Waseem Shah','Male','SE'),
   ROW(17,'Eman Hassan','Javed Hassan','Female','CS'),
   ROW(18,'Asad Mir','Karim Mir','Male','DS'),
   ROW(19,'Maya Sheikh','Ahsan Sheikh','Female','BBA'),
   ROW(20,'Faris Khan','Sohail Khan','Male','CY'),
   ROW(21,'Sana Iqbal','Waseem Iqbal','Female','CS'),
   ROW(22,'Danish Ahmed','Javed Ahmed','Male','AI'),
   ROW(23,'Noor Malik','Karim Malik','Female','DS'),
   ROW(24,'Mustafa Qureshi','Ahsan Qureshi','Male','SE'),
   ROW(25,'Fiza Siddiqui','Sohail Siddiqui','Female','BBA'),
   ROW(26,'Hamza Raza','Waseem Raza','Male','AI'),
   ROW(27,'Hania Ali','Javed Ali','Female','CS'),
   ROW(28,'Saad Abbas','Karim Abbas','Male','AI'),
   ROW(29,'Aliya Aziz','Ahsan Aziz','Female','SE'),
   ROW(30,'Talha Haider','Sohail Haider','Male','CS'),
   ROW(31,'Iqra Shah','Waseem Shah','Female','DS'),
   ROW(32,'Rayyan Hassan','Javed Hassan','Male','BBA'),
   ROW(33,'Maryam Mir','Karim Mir','Female','CY'),
   ROW(34,'Sameer Sheikh','Ahsan Sheikh','Male','CS'),
   ROW(35,'Zara Khan','Sohail Khan','Female','AI'),
   ROW(36,'Yusuf Iqbal','Waseem Iqbal','Male','DS'),
   ROW(37,'Rida Ahmed','Javed Ahmed','Female','SE'),
   ROW(38,'Ibrahim Malik','Karim Malik','Male','BBA'),
   ROW(39,'Sofia Qureshi','Ahsan Qureshi','Female','AI'),
   ROW(40,'Amir Siddiqui','Sohail Siddiqui','Male','CS'),
   ROW(41,'Maha Raza','Waseem Raza','Female','AI'),
   ROW(42,'Raza Ali','Javed Ali','Male','SE'),
   ROW(43,'Kiran Abbas','Karim Abbas','Female','CS'),
   ROW(44,'Nabeel Aziz','Ahsan Aziz','Male','DS'),
   ROW(45,'Mehak Haider','Sohail Haider','Female','BBA'),
   ROW(46,'Zubair Shah','Waseem Shah','Male','CY'),
   ROW(47,'Fatima Hassan','Javed Hassan','Female','CS'),
   ROW(48,'Umair Mir','Karim Mir','Male','AI'),
   ROW(49,'Alina Sheikh','Ahsan Sheikh','Female','DS'),
   ROW(50,'Usman Khan','Sohail Khan','Male','SE'),
   ROW(51,'Nadia Iqbal','Waseem Iqbal','Female','BBA'),
   ROW(52,'Arham Ahmed','Javed Ahmed','Male','AI'),
   ROW(53,'Mina Malik','Karim Malik','Female','CS'),
   ROW(54,'Azlan Qureshi','Ahsan Qureshi','Male','AI'),
   ROW(55,'Saira Siddiqui','Sohail Siddiqui','Female','SE'),
   ROW(56,'Owais Raza','Waseem Raza','Male','CS'),
   ROW(57,'Farah Ali','Javed Ali','Female','DS'),
   ROW(58,'Rohan Abbas','Karim Abbas','Male','BBA'),
   ROW(59,'Maira Aziz','Ahsan Aziz','Female','CY'),
   ROW(60,'Shayan Haider','Sohail Haider','Male','CS')
  ) AS s(n,person,father,gender,dept)
  JOIN Departments d ON s.dept=d.code
  CROSS JOIN LATERAL (SELECT DATE_SUB(CURRENT_TIMESTAMP, INTERVAL (s.n*s.n*2+s.n) HOUR) AS stamp) AS t;

  INSERT INTO Enrollments(studentId,courseId,semester,academicYear,status)
  SELECT s.id,c.id,s.semester,YEAR(s.admissionDate),
   CASE WHEN s.status='Graduated' THEN 'Completed' WHEN s.id%7=0 THEN 'Pending' ELSE 'Enrolled' END
  FROM Students s JOIN Courses c ON c.departmentId=s.departmentId;

  INSERT INTO AcademicEvents(title,kind,startsAt,location,description,createdBy)
  SELECT title,kind,CURRENT_DATE + INTERVAL n DAY + INTERVAL h HOUR,place,info,admin_id
  FROM (VALUES ROW('Design lab','Workshop',1,10,'Studio 2','Bring a sketchbook'),
   ROW('Calculus midterm','Exam',3,9,'Hall A','Chapters 1 to 4'),
   ROW('Database project','Deadline',6,17,'Online','Upload your final report'),
   ROW('Student showcase','Other',10,12,'Atrium','Open to all programs'),
   ROW('English final','Exam',18,11,'Hall B','Written examination')) AS x(title,kind,n,h,place,info);
  INSERT INTO ActivityLogs(userId,action,entity,detail)
  VALUES (admin_id,'Imported','Sample data','60 fictional students and academic records');
  COMMIT;
END//
DELIMITER ;
CALL campuslarp_load_demo();
DROP PROCEDURE campuslarp_load_demo;
