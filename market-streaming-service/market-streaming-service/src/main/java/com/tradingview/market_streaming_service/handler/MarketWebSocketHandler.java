package com.tradingview.market_streaming_service.handler;

import com.tradingview.market_streaming_service.model.CandleUpdateEvent;
import com.tradingview.market_streaming_service.request.SubscribeRequest;
import com.tradingview.market_streaming_service.service.BroadcastService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.socket.WebSocketHandler;
import org.springframework.web.reactive.socket.WebSocketMessage;
import org.springframework.web.reactive.socket.WebSocketSession;
import reactor.core.publisher.Mono;
import tools.jackson.databind.ObjectMapper;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class MarketWebSocketHandler implements WebSocketHandler {

    private final BroadcastService broadcastService;
    private final ObjectMapper objectMapper;

    @Override
    public Mono<Void> handle(WebSocketSession session) {
        // Tracks which "SYMBOL:RESOLUTION" rooms this browser tab subscribed to
        Set<String> subscriptions = ConcurrentHashMap.newKeySet();

        // 1. Incoming messages from browser (subscribe / unsubscribe)
        Mono<Void> input = session.receive()
                .map(WebSocketMessage::getPayloadAsText)
                .doOnNext(payload -> handleClientMessage(payload, subscriptions, session.getId()))
                .doOnError(err -> log.warn("WebSocket input error [{}]: {}", session.getId(), err.getMessage()))
                .then();

        // 2. Outgoing live candle updates pushed to browser
        Mono<Void> output = session.send(
                broadcastService.getStream()
                        .filter(event -> subscriptions.contains(roomKey(event.getSymbol(), event.getResolution())))
                        .mapNotNull(this::toJson)
                        .map(session::textMessage)
        );

        return Mono.zip(input, output).then();
    }

    private void handleClientMessage(String payload, Set<String> subscriptions, String sessionId) {
        try {
            SubscribeRequest req = objectMapper.readValue(payload, SubscribeRequest.class);
            if (req.getSymbol() == null || req.getResolution() == null || req.getAction() == null) {
                return;
            }
            String key = roomKey(req.getSymbol(), req.getResolution());

            if ("subscribe".equalsIgnoreCase(req.getAction())) {
                subscriptions.add(key);
                log.info("Client {} subscribed to {}", sessionId, key);
            } else if ("unsubscribe".equalsIgnoreCase(req.getAction())) {
                subscriptions.remove(key);
                log.info("Client {} unsubscribed from {}", sessionId, key);
            }
        } catch (Exception e) {
            log.warn("Invalid WebSocket message from {}: {}", sessionId, payload);
        }
    }

    private String toJson(CandleUpdateEvent event) {
        try {
            return objectMapper.writeValueAsString(event);
        } catch (Exception e) {
            log.error("Failed to serialize CandleUpdateEvent", e);
            return null;
        }
    }

    private String roomKey(String symbol, String resolution) {
        return symbol.trim().toUpperCase() + ":" + resolution.trim();
    }
}