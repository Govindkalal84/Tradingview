package com.tradingview.market_streaming_service.service;

import com.tradingview.market_streaming_service.model.CandleUpdateEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class LiveTickSimulator {

    private final BroadcastService broadcastService;

    private double open = 95900.0;
    private double high = 95900.0;
    private double low = 95900.0;
    private double close = 95900.0;
    private double volume = 100.0;

    @Scheduled(fixedRate = 1000) // Pushes a live tick every 1 second
    public void emitTick() {
        double delta = ThreadLocalRandom.current().nextDouble(-45.0, 50.0);
        close = Math.round((close + delta) * 100.0) / 100.0;
        high = Math.max(high, close);
        low = Math.min(low, close);
        volume = Math.round((volume + ThreadLocalRandom.current().nextDouble(0.5, 5.0)) * 100.0) / 100.0;

        CandleUpdateEvent event = CandleUpdateEvent.builder()
                .symbol("BTCUSDT")
                .resolution("1D")
                .time(1700438400L) // Next day candle after history-service's last bar
                .open(open)
                .high(high)
                .low(low)
                .close(close)
                .volume(volume)
                .build();

        broadcastService.publish(event);
    }
}