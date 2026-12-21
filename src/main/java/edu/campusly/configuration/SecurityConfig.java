package edu.campusly.configuration;

import edu.campusly.security.Accounts;
import java.util.UUID;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.authentication.InternalAuthenticationServiceException;

@Configuration
public class SecurityConfig {
    @Bean
    BCryptPasswordEncoder passwords() { return new BCryptPasswordEncoder(12); }

    @Bean
    SecurityFilterChain security(HttpSecurity http, Accounts accounts) throws Exception {
        // Keep Spring's CSRF and session fixation protection enabled, including on login.
        http.authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/session","/api/register","/api/login","/error").permitAll()
            .requestMatchers(HttpMethod.PUT, "/api/profile").authenticated()
            .requestMatchers("/api/students/**","/api/enrollments/**").hasRole("ADMIN")
            .requestMatchers(HttpMethod.GET, "/api/**").authenticated()
            .requestMatchers("/api/**").hasRole("ADMIN")
            .anyRequest().permitAll())
            .exceptionHandling(errors -> errors
                .authenticationEntryPoint((req,res,e) -> res.setStatus(401))
                .accessDeniedHandler((req,res,e) -> res.setStatus(403)))
            .formLogin(login -> login.loginProcessingUrl("/api/login").usernameParameter("email")
                .successHandler((req,res,a) -> res.setStatus(204))
                .failureHandler((req,res,e) -> res.setStatus(
                    e instanceof InternalAuthenticationServiceException ? 503 : 401)))
            .rememberMe(remember -> remember.userDetailsService(accounts)
                .key(UUID.randomUUID().toString()).tokenValiditySeconds(7*86400))
            .logout(logout -> logout.logoutUrl("/api/logout")
                .deleteCookies("JSESSIONID","remember-me")
                .logoutSuccessHandler((req,res,a) -> res.setStatus(204)));
        return http.build();
    }
}
