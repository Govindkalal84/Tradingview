package com.tradingview.market_ingestion_service.connector;

import com.tradingview.market_ingestion_service.model.BinanceKlineMessage;
import com.tradingview.market_ingestion_service.model.CandleUpdateEvent;
import com.tradingview.market_ingestion_service.service.NormalizationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.socket.WebSocketMessage;
import org.springframework.web.reactive.socket.client.ReactorNettyWebSocketClient;
import reactor.core.publisher.Mono;
import reactor.util.retry.Retry;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.time.Duration;

@Slf4j
@Component
@RequiredArgsConstructor
public class BinanceWebSocketConnector {

    private final NormalizationService normalizationService;
    private final ObjectMapper objectMapper;
    private final WebClient webClient = WebClient.create();

    @Value("${ingestion.binance.ws-url}")
    private String binanceWsUrl;

    @Value("${ingestion.streaming-service-url}")
    private String streamingServiceUrl;

    @EventListener(ApplicationReadyEvent.class)
    public void connect() {
        ReactorNettyWebSocketClient client = new ReactorNettyWebSocketClient();
        URI uri = URI.create(binanceWsUrl);

        log.info("Connecting to Binance WebSocket: {}", binanceWsUrl);

        client.execute(uri, session ->
                        session.receive()
                                .map(WebSocketMessage::getPayloadAsText)
                                .flatMap(this::processPayload)
                                .then()
                )
                .retryWhen(Retry.backoff(Long.MAX_VALUE, Duration.ofSeconds(3))
                        .maxBackoff(Duration.ofSeconds(30))
                        .doBeforeRetry(sig -> log.warn("Reconnecting to Binance after error: {}", sig.failure().getMessage())))
                .subscribe(
                        null,
                        err -> log.error("Binance WebSocket stream terminated: {}", err.getMessage())
                );
    }

    private Mono<Void> processPayload(String json) {
        try {
            BinanceKlineMessage msg = objectMapper.readValue(json, BinanceKlineMessage.class);
            return normalizationService.normalize(msg)
                    .map(this::forwardToStreamingService)
                    .orElse(Mono.empty());
        } catch (Exception e) {
            log.warn("Failed to parse Binance payload: {}", e.getMessage());
            return Mono.empty();
        }
    }

    private Mono<Void> forwardToStreamingService(CandleUpdateEvent event) {
        log.info("Live Binance Tick: {} [{}] close={} vol={}",
                event.getSymbol(), event.getResolution(), event.getClose(), event.getVolume());

        return webClient.post()
                .uri(streamingServiceUrl)
                .bodyValue(event)
                .retrieve()
                .toBodilessEntity()
                .then()
                .onErrorResume(err -> {
                    log.debug("Streaming service unavailable ({}): {}", streamingServiceUrl, err.getMessage());
                    return Mono.empty();
                });
    }
}