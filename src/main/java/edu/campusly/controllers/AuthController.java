package edu.campusly.controllers;

import edu.campusly.models.Forms.*;
import edu.campusly.security.Accounts;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {
    private final Accounts accounts;
    private final JdbcTemplate db;
    private final BCryptPasswordEncoder encoder;

    public AuthController(Accounts accounts, JdbcTemplate db, BCryptPasswordEncoder encoder) {
        this.accounts = accounts;
        this.db = db;
        this.encoder = encoder;
    }

    @GetMapping("/session")
    public Map<String,Object> session(Authentication auth, CsrfToken csrf) {
        Map<String,Object> session = new HashMap<>();
        session.put("csrf",csrf.getToken());
        if (auth != null) session.put("user",accounts.profile(auth));
        return session;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public void register(@Valid @RequestBody Account a) {
        if (!a.password().equals(a.confirmPassword()))
            throw new IllegalArgumentException("Passwords do not match.");
        if (a.password().getBytes(StandardCharsets.UTF_8).length > 72)
            throw new IllegalArgumentException("Use at most 72 bytes for your password.");
        db.update("INSERT INTO Users(fullName,email,username,passwordHash) VALUES(?,?,?,?)",
            a.fullName().strip(),a.email(),a.username(),encoder.encode(a.password()));
    }

    @PutMapping("/profile")
    public Map<String,Object> rename(Authentication auth, @Valid @RequestBody Profile p) {
        accounts.rename(p.fullName(),auth.getName());
        return accounts.profile(auth);
    }
}
