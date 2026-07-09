package uk.creditengine.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import javax.sql.DataSource;

@Configuration
public class PostgresConfig {

    private static final Logger log = LoggerFactory.getLogger(PostgresConfig.class);

    @Value("${spring.datasource.url:}")      private String urlProp;
    @Value("${spring.datasource.username:}") private String usernameProp;
    @Value("${spring.datasource.password:}") private String passwordProp;

    @Bean
    @Primary
    public DataSource dataSource() {
        String url      = urlProp;
        String username = usernameProp;
        String password = passwordProp;

        String vcap = System.getenv("VCAP_SERVICES");
        if (vcap != null && !vcap.isEmpty()) {
            try {
                ObjectMapper mapper = new ObjectMapper();
                JsonNode root  = mapper.readTree(vcap);
                JsonNode creds = root.path("postgres").get(0).path("credentials");
                url      = creds.path("jdbcUrl").asText();
                username = creds.path("user").asText();
                password = creds.path("password").asText();
                log.info("PostgreSQL config from VCAP: {}", url);
            } catch (Exception e) {
                log.warn("Failed to parse VCAP_SERVICES for PostgreSQL, falling back to properties", e);
            }
        } else {
            log.info("PostgreSQL config from properties: {}", url);
        }

        return DataSourceBuilder.create()
                .driverClassName("org.postgresql.Driver")
                .url(url)
                .username(username)
                .password(password)
                .build();
    }
}