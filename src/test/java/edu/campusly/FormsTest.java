package edu.campusly;

import edu.campusly.models.Forms.*;
import jakarta.validation.Validation;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import static org.junit.jupiter.api.Assertions.*;

class FormsTest {
    @Test
    void rejectBadInput() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            assertFalse(validator.validate(new Account("", "wrong", "?", "short", "short")).isEmpty());
            assertFalse(validator.validate(new Enrollment(1,List.of(),13,0,"Unknown")).isEmpty());
            assertTrue(validator.validate(new Enrollment(1,List.of(1,2),1,2026,"Pending")).isEmpty());
            assertTrue(validator.validate(new Department("Computing","CS","Dr. Ali","")).isEmpty());
        }
    }

    @Test
    void bcryptUsesFreshSaltAndRejectsWrongPassword() {
        var encoder = new BCryptPasswordEncoder(12);
        String input = java.util.UUID.randomUUID().toString();
        String hash = encoder.encode(input);
        assertEquals(60,hash.length());
        assertNotEquals(hash,encoder.encode(input));
        assertTrue(encoder.matches(input,hash));
        assertFalse(encoder.matches(input+"!",hash));
    }

    public static void main(String[] args) {
        FormsTest test = new FormsTest();
        test.rejectBadInput();
        test.bcryptUsesFreshSaltAndRejectsWrongPassword();
        System.out.println("Input validation and BCrypt checks passed.");
    }
}
