package uk.creditengine.config;

import org.apache.geode.cache.Region;
import org.apache.geode.cache.client.ClientCache;
import org.apache.geode.cache.client.ClientCacheFactory;
import org.apache.geode.cache.client.ClientRegionFactory;
import org.apache.geode.cache.client.ClientRegionShortcut;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Configuration
public class GemFireConfig {

    private static final Logger log = LoggerFactory.getLogger(GemFireConfig.class);

    @Value("${app.gemfire.locator-host:localhost}") private String locatorHostProp;
    @Value("${app.gemfire.locator-port:55221}")     private int    locatorPortProp;
    @Value("${app.gemfire.region-name:credit-cache}") private String regionName;

    private String resolvedHost;
    private int    resolvedPort;
    private String resolvedUser;
    private String resolvedPassword;

    private void resolveFromVcap() {
        String vcap = System.getenv("VCAP_SERVICES");
        if (vcap == null || vcap.isEmpty()) {
            resolvedHost     = locatorHostProp;
            resolvedPort     = locatorPortProp;
            resolvedUser     = null;
            resolvedPassword = null;
            log.info("No VCAP_SERVICES — using properties: {}:{}", resolvedHost, resolvedPort);
            return;
        }
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root  = mapper.readTree(vcap);
            JsonNode creds = root.path("p-cloudcache").get(0).path("credentials");

            // Locator — format: "host[port]"
            String locatorStr = creds.path("locators").get(0).asText();
            int bracketOpen  = locatorStr.lastIndexOf('[');
            int bracketClose = locatorStr.lastIndexOf(']');
            resolvedHost = locatorStr.substring(0, bracketOpen);
            resolvedPort = Integer.parseInt(locatorStr.substring(bracketOpen + 1, bracketClose));

            // Credentials — prefer cluster_operator, fallback to first user
            resolvedUser     = null;
            resolvedPassword = null;
            JsonNode users = creds.path("users");
            for (JsonNode user : users) {
                String role = user.path("roles").get(0).asText("");
                if (role.equals("cluster_operator")) {
                    resolvedUser     = user.path("username").asText();
                    resolvedPassword = user.path("password").asText();
                    break;
                }
            }
            if (resolvedUser == null) {
                resolvedUser     = users.get(0).path("username").asText();
                resolvedPassword = users.get(0).path("password").asText();
            }

            log.info("GemFire locator from VCAP: {}:{}", resolvedHost, resolvedPort);
            log.info("GemFire credentials resolved — user: {}", resolvedUser);

        } catch (Exception e) {
            log.warn("Failed to parse VCAP_SERVICES for GemFire, falling back to properties", e);
            resolvedHost     = locatorHostProp;
            resolvedPort     = locatorPortProp;
            resolvedUser     = null;
            resolvedPassword = null;
        }
    }

    @Bean(destroyMethod = "close")
    public ClientCache gemfireClientCache() {
        resolveFromVcap();
        log.info("Connecting to GemFire locator at {}:{}", resolvedHost, resolvedPort);

        ClientCacheFactory factory = new ClientCacheFactory()
                .addPoolLocator(resolvedHost, resolvedPort)
                .setPoolSubscriptionEnabled(true)
                .setPoolRetryAttempts(3)
                .set("log-level", "warning")
                .set("name", "credit-engine-v2");

        if (resolvedUser != null) {
            GemFireAuthInit.setCredentials(resolvedUser, resolvedPassword);
            factory.set("security-client-auth-init",
                    "uk.creditengine.config.GemFireAuthInit.create");
            log.info("GemFire auth configured for user: {}", resolvedUser);
        }

        ClientCache cache = factory.create();
        log.info("GemFire ClientCache connected successfully");
        return cache;
    }

    @Bean
    public Region<String, String> creditCacheRegion(ClientCache gemfireClientCache) {
        ClientRegionFactory<String, String> factory =
                gemfireClientCache.createClientRegionFactory(ClientRegionShortcut.PROXY);
        Region<String, String> region = factory.create(regionName);
        log.info("GemFire PROXY region '{}' ready", regionName);
        return region;
    }
}