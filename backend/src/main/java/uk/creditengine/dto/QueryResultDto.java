package uk.creditengine.dto;

import java.util.List;
import java.util.Map;

public class QueryResultDto {
    private String queryName;
    private long   totalCount;
    private List<Map<String, Object>> rows;
    private String insight;

    public QueryResultDto() {}

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private final QueryResultDto o = new QueryResultDto();
        public Builder queryName(String v)                 { o.queryName = v;   return this; }
        public Builder totalCount(long v)                  { o.totalCount = v;  return this; }
        public Builder rows(List<Map<String, Object>> v)   { o.rows = v;        return this; }
        public Builder insight(String v)                   { o.insight = v;     return this; }
        public QueryResultDto build()                      { return o; }
    }

    public String getQueryName()                 { return queryName; }
    public long   getTotalCount()                { return totalCount; }
    public List<Map<String, Object>> getRows()   { return rows; }
    public String getInsight()                   { return insight; }

    public void setQueryName(String v)                 { this.queryName = v; }
    public void setTotalCount(long v)                  { this.totalCount = v; }
    public void setRows(List<Map<String, Object>> v)   { this.rows = v; }
    public void setInsight(String v)                   { this.insight = v; }
}
