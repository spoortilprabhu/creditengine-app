package uk.creditengine;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class CreditEngineApplication {
    public static void main(String[] args) {
        SpringApplication.run(CreditEngineApplication.class, args);
    }
}
