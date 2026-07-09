package uk.creditengine.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.geode.cache.Region;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import uk.creditengine.dto.CustomerProfileDto;
import uk.creditengine.dto.QueryResultDto;

import java.util.Map;
import java.util.Optional;

@Service
public class CacheService {

    private static final Logger log = LoggerFactory.getLogger(CacheService.class);

    private static final String ANALYTICS_PREFIX = "ANALYTICS::";
    private static final String STATS_KEY        = "STATS::global";

    private static final String[] ALL_QUERY_IDS = {
        "loan_by_type", "decision_split", "score_bands", "employment_mix",
        "avg_loan_by_type", "high_risk", "income_bands", "postcode_hotspot", "rejection_reasons"
    };

    private final Region<String, String> creditCacheRegion;
    private final ObjectMapper           objectMapper;

    public CacheService(Region<String, String> creditCacheRegion, ObjectMapper objectMapper) {
        this.creditCacheRegion = creditCacheRegion;
        this.objectMapper      = objectMapper;
    }

    // ── Customer profile ──────────────────────────────────────────────────

    public void put(String crn, CustomerProfileDto profile) {
        try {
            String json = objectMapper.writeValueAsString(profile);
            creditCacheRegion.put(crn, json);
            log.info("GemFire WRITE  crn={} bytes={}", crn, json.length());
        } catch (Exception e) {
            log.warn("GemFire WRITE FAILED crn={} — {}", crn, e.getMessage());
        }
    }

    public Optional<CustomerProfileDto> get(String crn) {
        try {
            String json = creditCacheRegion.get(crn);
            if (json != null) {
                log.info("GemFire HIT    crn={}", crn);
                CustomerProfileDto p = objectMapper.readValue(json, CustomerProfileDto.class);
                p.setCacheSource("GEMFIRE");
                return Optional.of(p);
            }
            log.info("GemFire MISS   crn={}", crn);
        } catch (Exception e) {
            log.warn("GemFire READ FAILED crn={} — {}", crn, e.getMessage());
        }
        return Optional.empty();
    }

    public void evict(String crn) {
        try {
            creditCacheRegion.remove(crn);
            log.info("GemFire EVICT  crn={}", crn);
        } catch (Exception e) {
            log.warn("GemFire EVICT FAILED crn={} — {}", crn, e.getMessage());
        }
    }

    // ── Analytics cache ───────────────────────────────────────────────────

    public void putAnalytics(String queryId, QueryResultDto result) {
        try {
            String key  = ANALYTICS_PREFIX + queryId;
            String json = objectMapper.writeValueAsString(result);
            creditCacheRegion.put(key, json);
            log.info("GemFire WRITE  analytics key={} bytes={}", key, json.length());
        } catch (Exception e) {
            log.warn("GemFire WRITE FAILED analytics queryId={} — {}", queryId, e.getMessage());
        }
    }

    public Optional<QueryResultDto> getAnalytics(String queryId) {
        try {
            String key  = ANALYTICS_PREFIX + queryId;
            String json = creditCacheRegion.get(key);
            if (json != null) {
                log.info("GemFire HIT    analytics key={}", key);
                return Optional.of(objectMapper.readValue(json, QueryResultDto.class));
            }
            log.info("GemFire MISS   analytics key={}", key);
        } catch (Exception e) {
            log.warn("GemFire READ FAILED analytics queryId={} — {}", queryId, e.getMessage());
        }
        return Optional.empty();
    }

    public void evictAnalytics(String queryId) {
        try {
            String key = ANALYTICS_PREFIX + queryId;
            creditCacheRegion.remove(key);
            log.info("GemFire EVICT  analytics key={}", key);
        } catch (Exception e) {
            log.warn("GemFire EVICT FAILED analytics queryId={} — {}", queryId, e.getMessage());
        }
    }

    public void evictAllAnalytics() {
        for (String id : ALL_QUERY_IDS) {
            evictAnalytics(id);
        }
        evictStats();
        log.info("GemFire EVICT  all analytics + stats keys");
    }

    // ── Stats cache ───────────────────────────────────────────────────────

    public void putStats(Map<String, Object> stats) {
        try {
            String json = objectMapper.writeValueAsString(stats);
            creditCacheRegion.put(STATS_KEY, json);
            log.info("GemFire WRITE  stats key={} bytes={}", STATS_KEY, json.length());
        } catch (Exception e) {
            log.warn("GemFire WRITE FAILED stats — {}", e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    public Optional<Map<String, Object>> getStats() {
        try {
            String json = creditCacheRegion.get(STATS_KEY);
            if (json != null) {
                log.info("GemFire HIT    stats key={}", STATS_KEY);
                return Optional.of(objectMapper.readValue(json, Map.class));
            }
            log.info("GemFire MISS   stats key={}", STATS_KEY);
        } catch (Exception e) {
            log.warn("GemFire READ FAILED stats — {}", e.getMessage());
        }
        return Optional.empty();
    }

    public void evictStats() {
        try {
            creditCacheRegion.remove(STATS_KEY);
            log.info("GemFire EVICT  stats key={}", STATS_KEY);
        } catch (Exception e) {
            log.warn("GemFire EVICT FAILED stats — {}", e.getMessage());
        }
    }
}