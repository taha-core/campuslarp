package edu.campusly.exception;

import java.util.*;
import org.springframework.dao.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class ApiErrors {
    private ResponseEntity<Map<String,String>> problem(int status,String message) {
        return ResponseEntity.status(status).body(Map.of("message",message));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<?> validation(MethodArgumentNotValidException e) {
        var field=e.getBindingResult().getFieldError();
        return problem(400,field==null ? "Review the form." : "Check "+field.getField()+". "+field.getDefaultMessage());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<?> invalid(IllegalArgumentException e) { return problem(400,e.getMessage()); }

    @ExceptionHandler({HttpMessageNotReadableException.class,MethodArgumentTypeMismatchException.class})
    ResponseEntity<?> malformed() { return problem(400,"Check the fields, dates and numbers."); }

    @ExceptionHandler({EmptyResultDataAccessException.class,NoSuchElementException.class})
    ResponseEntity<?> missing() { return problem(404,"This record no longer exists. Refresh the page."); }

    @ExceptionHandler(DuplicateKeyException.class)
    ResponseEntity<?> duplicate() {
        return problem(409,"Already registered. Check the email, username, registration number, name, code or course selection.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<?> conflict() {
        return problem(409,"Check for duplicate or related records. Remove dependencies before deleting a course or department.");
    }

    @ExceptionHandler({DataAccessResourceFailureException.class,CannotCreateTransactionException.class})
    ResponseEntity<?> offline() {
        return problem(503,"Cannot reach CampuslyDB. Check the database server and connection settings.");
    }

    @ExceptionHandler(DataAccessException.class)
    ResponseEntity<?> database() {
        return problem(500,"Database operation failed. Check the schema and database permissions.");
    }
}
