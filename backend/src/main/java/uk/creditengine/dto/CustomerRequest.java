package uk.creditengine.dto;

public class CustomerRequest {
    private String  firstName;
    private String  lastName;
    private String  dateOfBirth;
    private String  postcode;
    private String  email;
    private String  phone;
    private String  employment;
    private Integer income;
    private String  employerName;
    private String  loanType;
    private Integer loanAmount;
    private Integer existingDebt;
    private Integer creditCards;
    private String  missedPayments;

    public CustomerRequest() {}

    public String  getFirstName()      { return firstName; }
    public String  getLastName()       { return lastName; }
    public String  getDateOfBirth()    { return dateOfBirth; }
    public String  getPostcode()       { return postcode; }
    public String  getEmail()          { return email; }
    public String  getPhone()          { return phone; }
    public String  getEmployment()     { return employment; }
    public Integer getIncome()         { return income; }
    public String  getEmployerName()   { return employerName; }
    public String  getLoanType()       { return loanType; }
    public Integer getLoanAmount()     { return loanAmount; }
    public Integer getExistingDebt()   { return existingDebt; }
    public Integer getCreditCards()    { return creditCards; }
    public String  getMissedPayments() { return missedPayments; }

    public void setFirstName(String v)      { this.firstName = v; }
    public void setLastName(String v)       { this.lastName = v; }
    public void setDateOfBirth(String v)    { this.dateOfBirth = v; }
    public void setPostcode(String v)       { this.postcode = v; }
    public void setEmail(String v)          { this.email = v; }
    public void setPhone(String v)          { this.phone = v; }
    public void setEmployment(String v)     { this.employment = v; }
    public void setIncome(Integer v)        { this.income = v; }
    public void setEmployerName(String v)   { this.employerName = v; }
    public void setLoanType(String v)       { this.loanType = v; }
    public void setLoanAmount(Integer v)    { this.loanAmount = v; }
    public void setExistingDebt(Integer v)  { this.existingDebt = v; }
    public void setCreditCards(Integer v)   { this.creditCards = v; }
    public void setMissedPayments(String v) { this.missedPayments = v; }
}
