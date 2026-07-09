package uk.creditengine.dto;

import uk.creditengine.model.Customer;
import uk.creditengine.model.LoanApplication;

import java.util.ArrayList;
import java.util.List;

public class CustomerProfileDto {

    private String  crn;
    private String  firstName;
    private String  lastName;
    private String  fullName;
    private String  dateOfBirth;
    private String  postcode;
    private String  email;
    private String  phone;
    private String  employmentStatus;
    private Integer annualIncome;
    private String  employerName;
    private Integer creditScore;
    private String  scoreBand;
    private String  scoreUpdated;
    private String  cacheSource;
    private List<LoanSummaryDto> loans;
    private String  createdAt;

    public CustomerProfileDto() {}

    // ── Builder ───────────────────────────────────────────────────────────
    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final CustomerProfileDto o = new CustomerProfileDto();
        public Builder crn(String v)                    { o.crn = v;              return this; }
        public Builder firstName(String v)              { o.firstName = v;        return this; }
        public Builder lastName(String v)               { o.lastName = v;         return this; }
        public Builder fullName(String v)               { o.fullName = v;         return this; }
        public Builder dateOfBirth(String v)            { o.dateOfBirth = v;      return this; }
        public Builder postcode(String v)               { o.postcode = v;         return this; }
        public Builder email(String v)                  { o.email = v;            return this; }
        public Builder phone(String v)                  { o.phone = v;            return this; }
        public Builder employmentStatus(String v)       { o.employmentStatus = v; return this; }
        public Builder annualIncome(Integer v)          { o.annualIncome = v;     return this; }
        public Builder employerName(String v)           { o.employerName = v;     return this; }
        public Builder creditScore(Integer v)           { o.creditScore = v;      return this; }
        public Builder scoreBand(String v)              { o.scoreBand = v;        return this; }
        public Builder scoreUpdated(String v)           { o.scoreUpdated = v;     return this; }
        public Builder cacheSource(String v)            { o.cacheSource = v;      return this; }
        public Builder loans(List<LoanSummaryDto> v)    { o.loans = v;            return this; }
        public Builder createdAt(String v)              { o.createdAt = v;        return this; }
        public CustomerProfileDto build()               { return o; }
    }

    // ── Static factory — converts Customer entity to DTO ─────────────────
    public static CustomerProfileDto from(Customer c, String cacheSource) {

        // Explicit typed list — avoids wildcard capture issue
        List<LoanApplication> rawLoans = c.getLoanApplications();
        List<LoanSummaryDto> loanDtos = new ArrayList<>();

        if (rawLoans != null) {
            for (LoanApplication l : rawLoans) {
                LoanSummaryDto dto = LoanSummaryDto.builder()
                    .id(l.getId())
                    .loanType(l.getLoanType())
                    .loanAmount(l.getLoanAmount())
                    .debtRatio(l.getDebtRatio())
                    .decision(l.getDecision() != null
                        ? l.getDecision().name().toLowerCase()
                        : "pending")
                    .scoreAtApplication(l.getScoreAtApplication())
                    .appliedAt(l.getAppliedAt() != null
                        ? l.getAppliedAt().toString()
                        : "")
                    .build();
                loanDtos.add(dto);
            }
        }

        return CustomerProfileDto.builder()
            .crn(c.getCrn())
            .firstName(c.getFirstName())
            .lastName(c.getLastName())
            .fullName(c.getFirstName() + " " + c.getLastName())
            .dateOfBirth(c.getDateOfBirth())
            .postcode(c.getPostcode())
            .email(c.getEmail())
            .phone(c.getPhone())
            .employmentStatus(c.getEmploymentStatus())
            .annualIncome(c.getAnnualIncome())
            .employerName(c.getEmployerName())
            .creditScore(c.getCreditScore())
            .scoreBand(c.getScoreBand())
            .scoreUpdated(c.getScoreUpdated() != null
                ? c.getScoreUpdated().toString()
                : null)
            .cacheSource(cacheSource)
            .loans(loanDtos)
            .createdAt(c.getCreatedAt() != null
                ? c.getCreatedAt().toString()
                : "")
            .build();
    }

    // ── Getters ───────────────────────────────────────────────────────────
    public String  getCrn()                          { return crn; }
    public String  getFirstName()                    { return firstName; }
    public String  getLastName()                     { return lastName; }
    public String  getFullName()                     { return fullName; }
    public String  getDateOfBirth()                  { return dateOfBirth; }
    public String  getPostcode()                     { return postcode; }
    public String  getEmail()                        { return email; }
    public String  getPhone()                        { return phone; }
    public String  getEmploymentStatus()             { return employmentStatus; }
    public Integer getAnnualIncome()                 { return annualIncome; }
    public String  getEmployerName()                 { return employerName; }
    public Integer getCreditScore()                  { return creditScore; }
    public String  getScoreBand()                    { return scoreBand; }
    public String  getScoreUpdated()                 { return scoreUpdated; }
    public String  getCacheSource()                  { return cacheSource; }
    public List<LoanSummaryDto> getLoans()           { return loans; }
    public String  getCreatedAt()                    { return createdAt; }

    // ── Setters ───────────────────────────────────────────────────────────
    public void setCrn(String v)                     { this.crn = v; }
    public void setFirstName(String v)               { this.firstName = v; }
    public void setLastName(String v)                { this.lastName = v; }
    public void setFullName(String v)                { this.fullName = v; }
    public void setDateOfBirth(String v)             { this.dateOfBirth = v; }
    public void setPostcode(String v)                { this.postcode = v; }
    public void setEmail(String v)                   { this.email = v; }
    public void setPhone(String v)                   { this.phone = v; }
    public void setEmploymentStatus(String v)        { this.employmentStatus = v; }
    public void setAnnualIncome(Integer v)           { this.annualIncome = v; }
    public void setEmployerName(String v)            { this.employerName = v; }
    public void setCreditScore(Integer v)            { this.creditScore = v; }
    public void setScoreBand(String v)               { this.scoreBand = v; }
    public void setScoreUpdated(String v)            { this.scoreUpdated = v; }
    public void setCacheSource(String v)             { this.cacheSource = v; }
    public void setLoans(List<LoanSummaryDto> v)     { this.loans = v; }
    public void setCreatedAt(String v)               { this.createdAt = v; }
}
