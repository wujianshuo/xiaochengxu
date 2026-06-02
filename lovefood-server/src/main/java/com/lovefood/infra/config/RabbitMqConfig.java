package com.lovefood.infra.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMqConfig {

    public static final String TOPIC_EXCHANGE = "lovefood.topic";

    public static final String QUEUE_AI_ANALYZE = "q.ai.analyze";
    public static final String QUEUE_NOTIFY_SEND = "q.notify.send";
    public static final String QUEUE_ORDER_TIMEOUT = "q.order.timeout";

    public static final String RK_AI_ANALYZE = "ai.analyze";
    public static final String RK_NOTIFY_SEND = "notify.send";
    public static final String RK_ORDER_TIMEOUT = "order.timeout";

    @Bean
    public TopicExchange topicExchange() {
        return new TopicExchange(TOPIC_EXCHANGE, true, false);
    }

    @Bean
    public Queue aiAnalyzeQueue() {
        return new Queue(QUEUE_AI_ANALYZE, true);
    }

    @Bean
    public Queue notifySendQueue() {
        return new Queue(QUEUE_NOTIFY_SEND, true);
    }

    @Bean
    public Queue orderTimeoutQueue() {
        return new Queue(QUEUE_ORDER_TIMEOUT, true);
    }

    @Bean
    public Binding aiAnalyzeBinding() {
        return BindingBuilder.bind(aiAnalyzeQueue()).to(topicExchange()).with(RK_AI_ANALYZE);
    }

    @Bean
    public Binding notifySendBinding() {
        return BindingBuilder.bind(notifySendQueue()).to(topicExchange()).with(RK_NOTIFY_SEND);
    }

    @Bean
    public Binding orderTimeoutBinding() {
        return BindingBuilder.bind(orderTimeoutQueue()).to(topicExchange()).with(RK_ORDER_TIMEOUT);
    }

    @Bean
    public MessageConverter messageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}