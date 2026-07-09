package uk.creditengine.dto;

import java.util.List;

public class SimulateResult {
    private int    score;
    private String band;
    private String decision;
    private int    debtRatio;
    private List<String> factors;
    private String summary;

    public SimulateResult() {}

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final SimulateResult o = new SimulateResult();
        public Builder score(int v)              { o.score = v;    return this; }
        public Builder band(String v)            { o.band = v;     return this; }
        public Builder decision(String v)        { o.decision = v; return this; }
        public Builder debtRatio(int v)          { o.debtRatio = v;return this; }
        public Builder factors(List<String> v)   { o.factors = v;  return this; }
        public Builder summary(String v)         { o.summary = v;  return this; }
        public SimulateResult build()            { return o; }
    }

    public int          getScore()    { return score; }
    public String       getBand()     { return band; }
    public String       getDecision() { return decision; }
    public int          getDebtRatio(){ return debtRatio; }
    public List<String> getFactors()  { return factors; }
    public String       getSummary()  { return summary; }

    public void setScore(int v)            { this.score = v; }
    public void setBand(String v)          { this.band = v; }
    public void setDecision(String v)      { this.decision = v; }
    public void setDebtRatio(int v)        { this.debtRatio = v; }
    public void setFactors(List<String> v) { this.factors = v; }
    public void setSummary(String v)       { this.summary = v; }
}
