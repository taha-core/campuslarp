package edu.campusly.security;

import edu.campusly.repositories.Audit;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.event.InteractiveAuthenticationSuccessEvent;
import org.springframework.security.core.*;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Map;

@Service
public class Accounts implements UserDetailsService {
    private final JdbcTemplate db;
    private final Audit audit;

    public Accounts(JdbcTemplate db, Audit audit) {
        this.db = db;
        this.audit = audit;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        return db.query("SELECT email,passwordHash,role FROM Users WHERE email=?",
            (r,i) -> User.withUsername(r.getString("email")).password(r.getString("passwordHash"))
                .roles(r.getString("role")).build(), email.strip())
            .stream().findFirst().orElseThrow(() -> new UsernameNotFoundException("Unknown account"));
    }

    public static boolean admin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    public Map<String,Object> profile(Authentication auth) {
        var row = db.queryForMap("SELECT id,fullName,email,username,createdAt FROM Users WHERE email=?", auth.getName());
        row.put("role",admin(auth) ? "ADMIN" : "USER");
        return row;
    }

    @Transactional
    public void rename(String name, String email) {
        db.update("UPDATE Users SET fullName=? WHERE email=?",name.strip(),email);
        audit.record(email,"Updated","Profile",name.strip());
    }

    @EventListener
    public void signedIn(InteractiveAuthenticationSuccessEvent event) {
        audit.record(event.getAuthentication().getName(),"Signed in","Account","campuslarp");
    }
}
