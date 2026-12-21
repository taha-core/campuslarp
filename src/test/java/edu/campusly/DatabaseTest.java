package edu.campusly;

import com.fasterxml.jackson.databind.*;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Opt in only on a development CampuslyDB. HTTP requests run in-process through
// the actual security filters and controllers. Use a development account with
// permission to insert an administrator, never the production app credentials.
// Spring rolls back the test transaction. Identity values can still have gaps.
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@EnabledIfEnvironmentVariable(named="CAMPUSLY_SQL_TEST",matches="true")
class DatabaseTest {
    @Autowired MockMvc http;
    @Autowired JdbcTemplate db;
    @Autowired ObjectMapper json;
    @Autowired BCryptPasswordEncoder encoder;
    private MockHttpSession session = new MockHttpSession();
    private String csrf;
    private final String tag = UUID.randomUUID().toString().substring(0,8);
    private final String password = UUID.randomUUID().toString();

    private JsonNode request(MockHttpServletRequestBuilder call,Object body,int expected) throws Exception {
        call.session(session);
        if (csrf!=null) call.header("X-CSRF-TOKEN",csrf);
        if (body!=null) call.contentType("application/json").content(json.writeValueAsBytes(body));
        var result=http.perform(call).andExpect(status().is(expected)).andReturn();
        var bytes=result.getResponse().getContentAsByteArray();
        return bytes.length==0?null:json.readTree(bytes);
    }

    private void token() throws Exception {
        csrf=request(get("/api/session"),null,200).get("csrf").asText();
    }

    private void login(String email) throws Exception {
        token();
        request(post("/api/login").param("email",email).param("password",password),null,204);
        token();
    }

    @Test
    void realSqlRoundTrip() throws Exception {
        try (var connection = db.getDataSource().getConnection()) {
            assertTrue("CampuslyDB".equalsIgnoreCase(connection.getCatalog()));
            var meta = connection.getMetaData();
            if ("MySQL".equals(meta.getDatabaseProductName())) assertTrue(meta.getDatabaseMajorVersion() >= 8);
            else {
                assertEquals("Microsoft SQL Server",meta.getDatabaseProductName());
                assertEquals(16,meta.getDatabaseMajorVersion());
            }
        }
        String email=tag+"@example.org";
        token();
        var account=Map.of("email",email,"username",tag,"fullName","Test User",
            "password",password,"confirmPassword",password);
        request(post("/api/register"),account,201);
        var row=db.queryForMap("SELECT role,passwordHash FROM Users WHERE email=?",email);
        assertEquals("USER",row.get("role"));
        assertTrue(encoder.matches(password,(String)row.get("passwordHash")));
        login(email);
        assertEquals("Renamed User",request(put("/api/profile"),Map.of("fullName","Renamed User"),200)
            .get("fullName").asText());
        assertTrue(request(get("/api/activity"),null,200).size() >= 2);
        request(get("/api/students"),null,403);
        request(post("/api/departments"),Map.of(),403);
        request(post("/api/logout"),null,204);
        session=new MockHttpSession();
        request(get("/api/dashboard"),null,401);

        // Insert a separate temporary test administrator in this transaction.
        String admin="a"+email;
        db.update("INSERT INTO Users(fullName,email,username,passwordHash,role) VALUES(?,?,?,?,'ADMIN')",
            "Test Admin",admin,"a"+tag,encoder.encode(password));
        login(admin);
        int before=request(get("/api/dashboard"),null,200).at("/current/students").asInt();
        var dept=Map.of("name","Department "+tag,"code","D"+tag,"head","Test Head","description","");
        int d=request(post("/api/departments"),dept,201).get("id").asInt();
        var course=Map.of("name","Test Course","code","C"+tag,"semester",1,"credits",3,
            "departmentId",d,"description","","active",true);
        int c=request(post("/api/courses"),course,201).get("id").asInt();
        assertTrue(request(get("/api/courses"),null,200).findValues("active").stream()
            .allMatch(JsonNode::isBoolean));
        var student=json.createObjectNode();
        student.put("fullName","Example Student").put("fatherName","Example Parent")
            .put("birthDate","2004-02-20").put("gender","Female").put("email","s"+email)
            .put("phone","03000000000").put("address","Example Road").put("registrationNo",tag)
            .put("departmentId",d).put("program","BS").put("semester",1).put("section","A")
            .put("admissionDate","2025-01-15").put("status","Active");
        request(post("/api/students"),Map.of(),400);
        int s=request(post("/api/students"),student,201).get("id").asInt();
        assertEquals(before+1,request(get("/api/dashboard"),null,200).at("/current/students").asInt());
        student.put("section","B");
        request(put("/api/students/"+s),student,200);
        assertEquals("B",db.queryForObject("SELECT section FROM Students WHERE id=?",String.class,s));
        var matches=request(get("/api/students").param("q",tag).param("section","B"),null,200);
        assertEquals(1,matches.size());
        assertEquals("2004-02-20",matches.get(0).get("birthDate").asText());
        assertEquals(0,request(get("/api/students").param("q",tag+"%"),null,200).size());
        assertEquals(0,request(get("/api/students").param("q","_"+tag.substring(1)),null,200).size());
        var enrollment=Map.of("studentId",s,"courseIds",List.of(c),"semester",1,"academicYear",2026,"status","Enrolled");
        request(post("/api/enrollments"),enrollment,201);
        assertEquals(1,request(get("/api/students/"+s),null,200).get("enrollments").size());
        assertTrue(request(get("/api/reports"),null,200).has("registrations"));
        var event=Map.of("title","Test event","kind","Exam","startsAt","2027-01-02T09:00","location","","description","");
        int eventId=request(post("/api/events"),event,201).get("id").asInt();
        var events=request(get("/api/events"),null,200);
        assertTrue(events.findValuesAsText("startsAt").contains("2027-01-02T09:00:00"));
        request(delete("/api/events/"+eventId),null,204);
        request(delete("/api/events/"+eventId),null,404);
        var metrics=db.queryForObject("SELECT metrics FROM ActivityLogs WHERE id=(SELECT MAX(id) FROM ActivityLogs WHERE userId=(SELECT id FROM Users WHERE email=?))",String.class,admin);
        assertEquals(before+1,json.readTree(metrics).get("students").asInt());
        request(post("/api/enrollments"),enrollment,409);
        request(post("/api/students"),student,409);
        request(delete("/api/students/"+s),null,204);
        assertEquals(0,db.queryForObject("SELECT COUNT(*) FROM Enrollments WHERE studentId=?",Integer.class,s));
        request(delete("/api/courses/"+c),null,204);
        request(delete("/api/departments/"+d),null,204);
        assertEquals(before,request(get("/api/dashboard"),null,200).at("/current/students").asInt());
    }
}
