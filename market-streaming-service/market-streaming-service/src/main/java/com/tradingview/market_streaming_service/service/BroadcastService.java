package com.tradingview.market_streaming_service.service;

import com.tradingview.market_streaming_service.model.CandleUpdateEvent;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

@Service
public class BroadcastService {

    // Hot multicast sink: shares live candle events across all connected WebSocket clients
    private final Sinks.Many<CandleUpdateEvent> sink =
            Sinks.many().multicast().directBestEffort();

    public void publish(CandleUpdateEvent event) {
        sink.tryEmitNext(event);
    }

    public Flux<CandleUpdateEvent> getStream() {
        return sink.asFlux();
    }
}