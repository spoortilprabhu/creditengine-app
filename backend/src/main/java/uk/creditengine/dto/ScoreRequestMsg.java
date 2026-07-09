package uk.creditengine.dto;

import java.io.Serializable;

public class ScoreRequestMsg implements Serializable {
    private String  crn;
    private Long    applicationId;
    private String  employment;
    private Integer income;
    private Integer loanAmount;
    private String  loanType;
    private Integer existingDebt;
    private Integer creditCards;
    private String  missedPayments;

    public ScoreRequestMsg() {}

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final ScoreRequestMsg o = new ScoreRequestMsg();
        public Builder crn(String v)             { o.crn = v;             return this; }
        public Builder applicationId(Long v)     { o.applicationId = v;   return this; }
        public Builder employment(String v)      { o.employment = v;      return this; }
        public Builder income(Integer v)         { o.income = v;          return this; }
        public Builder loanAmount(Integer v)     { o.loanAmount = v;      return this; }
        public Builder loanType(String v)        { o.loanType = v;        return this; }
        public Builder existingDebt(Integer v)   { o.existingDebt = v;    return this; }
        public Builder creditCards(Integer v)    { o.creditCards = v;     return this; }
        public Builder missedPayments(String v)  { o.missedPayments = v;  return this; }
        public ScoreRequestMsg build()           { return o; }
    }

    public String  getCrn()            { return crn; }
    public Long    getApplicationId()  { return applicationId; }
    public String  getEmployment()     { return employment; }
    public Integer getIncome()         { return income; }
    public Integer getLoanAmount()     { return loanAmount; }
    public String  getLoanType()       { return loanType; }
    public Integer getExistingDebt()   { return existingDebt; }
    public Integer getCreditCards()    { return creditCards; }
    public String  getMissedPayments() { return missedPayments; }

    public void setCrn(String v)            { this.crn = v; }
    public void setApplicationId(Long v)    { this.applicationId = v; }
    public void setEmployment(String v)     { this.employment = v; }
    public void setIncome(Integer v)        { this.income = v; }
    public void setLoanAmount(Integer v)    { this.loanAmount = v; }
    public void setLoanType(String v)       { this.loanType = v; }
    public void setExistingDebt(Integer v)  { this.existingDebt = v; }
    public void setCreditCards(Integer v)   { this.creditCards = v; }
    public void setMissedPayments(String v) { this.missedPayments = v; }
}
