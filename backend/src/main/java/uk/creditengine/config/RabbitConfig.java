package uk.creditengine.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.rabbit.connection.CachingConnectionFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitConfig {

    private static final Logger log = LoggerFactory.getLogger(RabbitConfig.class);

    @Value("${app.rabbitmq.exchange}")          private String exchange;
    @Value("${app.rabbitmq.score-queue}")       private String scoreQueue;
    @Value("${app.rabbitmq.score-routing-key}") private String routingKey;

    @Value("${spring.rabbitmq.host:}")          private String hostProp;
    @Value("${spring.rabbitmq.port:5672}")      private int portProp;
    @Value("${spring.rabbitmq.username:}")      private String usernameProp;
    @Value("${spring.rabbitmq.password:}")      private String passwordProp;
    @Value("${spring.rabbitmq.virtual-host:/}") private String vhostProp;

    @Bean
    public ConnectionFactory connectionFactory() {
        String host = hostProp;
        int port = portProp;
        String username = usernameProp;
        String password = passwordProp;
        String vhost = vhostProp;

        String vcap = System.getenv("VCAP_SERVICES");
        if (vcap != null && !vcap.isEmpty()) {
            try {
                ObjectMapper mapper = new ObjectMapper();
                JsonNode root = mapper.readTree(vcap);
                JsonNode creds = root.path("p.rabbitmq").get(0).path("credentials");
                JsonNode amqp = creds.path("protocols").path("amqp");

                host     = amqp.path("host").asText();
                port     = amqp.path("port").asInt(5672);
                username = amqp.path("username").asText();
                password = amqp.path("password").asText();
                vhost    = amqp.path("vhost").asText();

                log.info("RabbitMQ config from VCAP: {}:{}/{}", host, port, vhost);
            } catch (Exception e) {
                log.warn("Failed to parse VCAP_SERVICES for RabbitMQ, falling back to properties", e);
            }
        } else {
            log.info("RabbitMQ config from properties: {}:{}/{}", host, port, vhost);
        }

        CachingConnectionFactory factory = new CachingConnectionFactory();
        factory.setHost(host);
        factory.setPort(port);
        factory.setUsername(username);
        factory.setPassword(password);
        factory.setVirtualHost(vhost);
        return factory;
    }

    @Bean
    public TopicExchange creditExchange() {
        return ExchangeBuilder.topicExchange(exchange).durable(true).build();
    }

    @Bean
    public Queue scoreQueue() {
        return QueueBuilder.durable(scoreQueue)
                .withArgument("x-message-ttl", 120_000)
                .build();
    }

    @Bean
    public Binding scoreBinding(Queue scoreQueue, TopicExchange creditExchange) {
        return BindingBuilder.bind(scoreQueue).to(creditExchange).with(routingKey);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter());
        return template;
    }

    @Bean
    public SimpleRabbitListenerContainerFactory rabbitListenerContainerFactory(
            ConnectionFactory connectionFactory) {
        SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
        factory.setConnectionFactory(connectionFactory);
        factory.setMessageConverter(jsonMessageConverter());
        factory.setConcurrentConsumers(2);
        factory.setMaxConcurrentConsumers(5);
        return factory;
    }
}