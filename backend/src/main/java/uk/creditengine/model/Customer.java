package uk.creditengine.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "customers")
public class Customer {

    @Id
    @Column(name = "crn", nullable = false, unique = true, length = 20)
    private String crn;

    @Column(name = "first_name", nullable = false) private String firstName;
    @Column(name = "last_name",  nullable = false) private String lastName;
    @Column(name = "date_of_birth")                private String dateOfBirth;
    @Column(name = "postcode", length = 10)        private String postcode;
    @Column(name = "email", length = 100)          private String email;
    @Column(name = "phone", length = 20)           private String phone;
    @Column(name = "employment_status")            private String employmentStatus;
    @Column(name = "annual_income")                private Integer annualIncome;
    @Column(name = "employer_name")                private String employerName;

    /** Number of credit cards — used in scoring when no per-application value provided */
    @Column(name = "credit_cards")                 private Integer creditCards;

    /** Missed payments history — used in scoring */
    @Column(name = "missed_payments", length = 10) private String missedPayments;

    @Column(name = "credit_score")                 private Integer creditScore;
    @Column(name = "score_band")                   private String  scoreBand;
    @Column(name = "score_updated")                private LocalDateTime scoreUpdated;

    @OneToMany(mappedBy = "crn", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @OrderBy("appliedAt DESC")
    private List<LoanApplication> loanApplications = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Customer() {}

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final Customer c = new Customer();
        public Builder crn(String v)              { c.crn = v;              return this; }
        public Builder firstName(String v)        { c.firstName = v;        return this; }
        public Builder lastName(String v)         { c.lastName = v;         return this; }
        public Builder dateOfBirth(String v)      { c.dateOfBirth = v;      return this; }
        public Builder postcode(String v)         { c.postcode = v;         return this; }
        public Builder email(String v)            { c.email = v;            return this; }
        public Builder phone(String v)            { c.phone = v;            return this; }
        public Builder employmentStatus(String v) { c.employmentStatus = v; return this; }
        public Builder annualIncome(Integer v)    { c.annualIncome = v;     return this; }
        public Builder employerName(String v)     { c.employerName = v;     return this; }
        public Builder creditCards(Integer v)     { c.creditCards = v;      return this; }
        public Builder missedPayments(String v)   { c.missedPayments = v;   return this; }
        public Customer build()                   { return c; }
    }

    public String        getCrn()              { return crn; }
    public String        getFirstName()        { return firstName; }
    public String        getLastName()         { return lastName; }
    public String        getDateOfBirth()      { return dateOfBirth; }
    public String        getPostcode()         { return postcode; }
    public String        getEmail()            { return email; }
    public String        getPhone()            { return phone; }
    public String        getEmploymentStatus() { return employmentStatus; }
    public Integer       getAnnualIncome()     { return annualIncome; }
    public String        getEmployerName()     { return employerName; }
    public Integer       getCreditCards()      { return creditCards; }
    public String        getMissedPayments()   { return missedPayments; }
    public Integer       getCreditScore()      { return creditScore; }
    public String        getScoreBand()        { return scoreBand; }
    public LocalDateTime getScoreUpdated()     { return scoreUpdated; }
    public LocalDateTime getCreatedAt()        { return createdAt; }
    public LocalDateTime getUpdatedAt()        { return updatedAt; }
    public List<LoanApplication> getLoanApplications() { return loanApplications; }

    public void setCrn(String v)                 { this.crn = v; }
    public void setFirstName(String v)           { this.firstName = v; }
    public void setLastName(String v)            { this.lastName = v; }
    public void setDateOfBirth(String v)         { this.dateOfBirth = v; }
    public void setPostcode(String v)            { this.postcode = v; }
    public void setEmail(String v)               { this.email = v; }
    public void setPhone(String v)               { this.phone = v; }
    public void setEmploymentStatus(String v)    { this.employmentStatus = v; }
    public void setAnnualIncome(Integer v)       { this.annualIncome = v; }
    public void setEmployerName(String v)        { this.employerName = v; }
    public void setCreditCards(Integer v)        { this.creditCards = v; }
    public void setMissedPayments(String v)      { this.missedPayments = v; }
    public void setCreditScore(Integer v)        { this.creditScore = v; }
    public void setScoreBand(String v)           { this.scoreBand = v; }
    public void setScoreUpdated(LocalDateTime v) { this.scoreUpdated = v; }
    public void setLoanApplications(List<LoanApplication> v) { this.loanApplications = v; }
}
