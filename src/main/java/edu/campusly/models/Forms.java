package edu.campusly.models;

import jakarta.validation.constraints.*;
import java.time.*;
import java.util.List;

// Only fields in these records may be provided by the browser. IDs and roles are server-owned.
public final class Forms {
    private Forms() {}
    private static final String CODE = "[A-Za-z0-9][A-Za-z0-9._/-]*";
    private static final String EMAIL = "[^\\s@]+@[^\\s@]+\\.[^\\s@]+";

    public record Account(
        @NotBlank @Size(max=100) String fullName,
        @NotBlank @Email @Pattern(regexp=EMAIL) @Size(max=254) String email,
        @NotBlank @Pattern(regexp="[A-Za-z0-9_.-]{3,32}") String username,
        @NotBlank @Size(min=8,max=72) String password,
        @NotNull String confirmPassword) {}

    public record Profile(@NotBlank @Size(max=100) String fullName) {}

    public record Student(
        @NotBlank @Size(max=100) String fullName,
        @NotBlank @Size(max=100) String fatherName,
        @NotNull @Past LocalDate birthDate,
        @NotNull @Pattern(regexp="Female|Male|Other|Prefer not to say") String gender,
        @NotBlank @Email @Pattern(regexp=EMAIL) @Size(max=254) String email,
        @NotBlank @Pattern(regexp="(?=(?:\\D*\\d){7,15}\\D*$)\\+?[0-9() -]{7,23}") String phone,
        @NotBlank @Size(max=300) String address,
        @NotBlank @Pattern(regexp=CODE) @Size(max=32) String registrationNo,
        @Positive int departmentId,
        @NotBlank @Size(max=100) String program,
        @Min(1) @Max(12) int semester,
        @NotBlank @Pattern(regexp=CODE) @Size(max=8) String section,
        @NotNull LocalDate admissionDate,
        @NotNull @Pattern(regexp="Active|Inactive|Graduated") String status) {}

    public record Department(
        @NotBlank @Size(max=100) String name,
        @NotBlank @Pattern(regexp=CODE) @Size(max=12) String code,
        @NotBlank @Size(max=100) String head,
        @NotNull @Size(max=600) String description) {}

    public record Course(
        @NotBlank @Size(max=100) String name,
        @NotBlank @Pattern(regexp=CODE) @Size(max=16) String code,
        @Min(1) @Max(6) int credits,
        @Positive int departmentId,
        @Min(1) @Max(12) int semester,
        @NotNull @Size(max=600) String description,
        @NotNull Boolean active) {}

    private static final String STATES = "Pending|Enrolled|Completed|Dropped";
    public record Enrollment(
        @Positive int studentId,
        @NotEmpty @Size(max=100) List<@NotNull @Positive Integer> courseIds,
        @Min(1) @Max(12) int semester,
        @Min(1900) @Max(2200) int academicYear,
        @NotNull @Pattern(regexp=STATES) String status) {}

    public record State(@NotNull @Pattern(regexp=STATES) String status) {}

    public record Event(
        @NotBlank @Size(max=120) String title,
        @NotNull @Pattern(regexp="Exam|Deadline|Workshop|Holiday|Other") String kind,
        @NotNull LocalDateTime startsAt,
        @NotNull @Size(max=120) String location,
        @NotNull @Size(max=600) String description) {}
}
