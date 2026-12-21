# campuslarp

**Your campus, organized.** A student records portal for a university demonstration. Spring Boot serves a single-page interface and a session-protected REST API on the same port, with Spring JDBC and MySQL.

## Run it

You need JDK 17 or 21, Maven 3.9 and MySQL 8.4 or later with TLS enabled.

1. As a MySQL administrator, run `database/mysql/schema.sql` once.
2. Create the application login and save the generated password:

   ```sql
   CREATE USER 'campusly_app'@'localhost' IDENTIFIED BY RANDOM PASSWORD REQUIRE SSL;
   ```

3. Run `database/mysql/app_permissions.sql`.
4. In PowerShell, run `.\start.ps1`, enter that password and open [http://127.0.0.1:8080](http://127.0.0.1:8080).
5. Click **Create account**. To make your account an administrator, run this and sign in again:

   ```sql
   UPDATE CampuslyDB.Users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
   ```

6. Optional: run `database/mysql/sample_data.sql` for fictional demo records.

The scripts directly under `database/` are for Microsoft SQL Server, used with the `sqlserver` Spring profile.

## Access and scope

Administrators manage academic records and see all activity. Standard accounts see aggregate metrics, reports, course and department information, the calendar, their own history and profile. Student records and enrollment details are administrator-only.

Designed for a **local classroom project** with fictional data. It is not hardened for real student data.

## Credits

Maven resolves Spring Boot, MySQL Connector/J, Microsoft JDBC, validation, Spring Security, test libraries and the [Chart.js WebJar](https://mvnrepository.com/artifact/org.webjars.npm/chart.js/4.4.7). A local subset of [Lucide](src/main/resources/static/assets/Lucide-LICENSE.txt) supplies interface icons. The typefaces are [Gabarito](src/main/resources/static/assets/fonts/Gabarito-OFL.txt) and [Instrument Sans](src/main/resources/static/assets/fonts/Instrument-Sans-OFL.txt), both under the SIL Open Font License. The campus photographs are cropped and licensed [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/): `campus`, `friends` and `register` by the University of the Fraser Valley ([1](https://commons.wikimedia.org/wiki/File:International_students-2_%2824034658759%29.jpg), [2](https://commons.wikimedia.org/wiki/File:International_students-22_%2824402464465%29.jpg), [3](https://commons.wikimedia.org/wiki/File:International_students-9_%2824106847130%29.jpg)), and `sign-in` by [Tulane Public Relations](https://commons.wikimedia.org/wiki/File:Students_Sitting_in_Front_of_Azaleas_%283349148011%29.jpg). Keep the credits on the pages that show them. The fonts, photographs and logo are served locally and work offline. The frontend loads Chart.js on demand.
