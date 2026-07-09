package uk.creditengine.dto;

/** Scoring algorithm weights — editable from Developer UI */
public class ScoringWeightsDto {
    // Employment
    private int employed       = 100;
    private int contractor     = 80;
    private int selfEmployed   = 50;
    private int partTime       = 30;
    private int retired        = 60;
    private int unemployed     = -150;
    // Loan-to-income
    private int ltiVeryLow     = 80;   // < 0.5x
    private int ltiLow         = 50;   // 0.5-1x
    private int ltiMed         = 10;   // 1-2x
    private int ltiHigh        = -40;  // 2-4x
    private int ltiVeryHigh    = -90;  // > 4x
    // Debt-to-income
    private int dtiVeryLow     = 70;   // < 20%
    private int dtiLow         = 30;   // 20-35%
    private int dtiMed         = 0;    // 35-50%
    private int dtiHigh        = -50;  // 50-70%
    private int dtiVeryHigh    = -120; // > 70%
    // Missed payments
    private int missedNone     = 80;
    private int missed1        = -60;
    private int missed2        = -120;
    private int missed3Plus    = -200;
    // Credit cards
    private int cards0         = 10;
    private int cards1         = 30;
    private int cards2         = -10;
    private int cards3Plus     = -40;
    // Loan purpose
    private int mortgage       = 30;
    private int car            = 20;
    private int business       = -20;
    private int debtConsolidat = -30;
    // Thresholds
    private int approvedThresh = 750;
    private int reviewThresh   = 600;

    public ScoringWeightsDto() {}
    public int getEmployed()        { return employed; }
    public int getContractor()      { return contractor; }
    public int getSelfEmployed()    { return selfEmployed; }
    public int getPartTime()        { return partTime; }
    public int getRetired()         { return retired; }
    public int getUnemployed()      { return unemployed; }
    public int getLtiVeryLow()      { return ltiVeryLow; }
    public int getLtiLow()          { return ltiLow; }
    public int getLtiMed()          { return ltiMed; }
    public int getLtiHigh()         { return ltiHigh; }
    public int getLtiVeryHigh()     { return ltiVeryHigh; }
    public int getDtiVeryLow()      { return dtiVeryLow; }
    public int getDtiLow()          { return dtiLow; }
    public int getDtiMed()          { return dtiMed; }
    public int getDtiHigh()         { return dtiHigh; }
    public int getDtiVeryHigh()     { return dtiVeryHigh; }
    public int getMissedNone()      { return missedNone; }
    public int getMissed1()         { return missed1; }
    public int getMissed2()         { return missed2; }
    public int getMissed3Plus()     { return missed3Plus; }
    public int getCards0()          { return cards0; }
    public int getCards1()          { return cards1; }
    public int getCards2()          { return cards2; }
    public int getCards3Plus()      { return cards3Plus; }
    public int getMortgage()        { return mortgage; }
    public int getCar()             { return car; }
    public int getBusiness()        { return business; }
    public int getDebtConsolidat()  { return debtConsolidat; }
    public int getApprovedThresh()  { return approvedThresh; }
    public int getReviewThresh()    { return reviewThresh; }

    public void setEmployed(int v)       { this.employed = v; }
    public void setContractor(int v)     { this.contractor = v; }
    public void setSelfEmployed(int v)   { this.selfEmployed = v; }
    public void setPartTime(int v)       { this.partTime = v; }
    public void setRetired(int v)        { this.retired = v; }
    public void setUnemployed(int v)     { this.unemployed = v; }
    public void setLtiVeryLow(int v)     { this.ltiVeryLow = v; }
    public void setLtiLow(int v)         { this.ltiLow = v; }
    public void setLtiMed(int v)         { this.ltiMed = v; }
    public void setLtiHigh(int v)        { this.ltiHigh = v; }
    public void setLtiVeryHigh(int v)    { this.ltiVeryHigh = v; }
    public void setDtiVeryLow(int v)     { this.dtiVeryLow = v; }
    public void setDtiLow(int v)         { this.dtiLow = v; }
    public void setDtiMed(int v)         { this.dtiMed = v; }
    public void setDtiHigh(int v)        { this.dtiHigh = v; }
    public void setDtiVeryHigh(int v)    { this.dtiVeryHigh = v; }
    public void setMissedNone(int v)     { this.missedNone = v; }
    public void setMissed1(int v)        { this.missed1 = v; }
    public void setMissed2(int v)        { this.missed2 = v; }
    public void setMissed3Plus(int v)    { this.missed3Plus = v; }
    public void setCards0(int v)         { this.cards0 = v; }
    public void setCards1(int v)         { this.cards1 = v; }
    public void setCards2(int v)         { this.cards2 = v; }
    public void setCards3Plus(int v)     { this.cards3Plus = v; }
    public void setMortgage(int v)       { this.mortgage = v; }
    public void setCar(int v)            { this.car = v; }
    public void setBusiness(int v)       { this.business = v; }
    public void setDebtConsolidat(int v) { this.debtConsolidat = v; }
    public void setApprovedThresh(int v) { this.approvedThresh = v; }
    public void setReviewThresh(int v)   { this.reviewThresh = v; }
}
