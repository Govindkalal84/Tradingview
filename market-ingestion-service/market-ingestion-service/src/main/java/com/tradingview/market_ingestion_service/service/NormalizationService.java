package com.tradingview.market_ingestion_service.service;

import com.tradingview.market_ingestion_service.model.BinanceKlineMessage;
import com.tradingview.market_ingestion_service.model.CandleUpdateEvent;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class NormalizationService {

    public Optional<CandleUpdateEvent> normalize(BinanceKlineMessage message) {
        if (message == null || message.getKline() == null) {
            return Optional.empty();
        }

        BinanceKlineMessage.KlineData k = message.getKline();

        CandleUpdateEvent event = CandleUpdateEvent.builder()
                .symbol(message.getSymbol().toUpperCase())
                .resolution(mapResolution(k.getInterval()))
                .time(k.getStartTimeMs() / 1000L) // Convert ms -> UNIX seconds
                .open(Double.parseDouble(k.getOpen()))
                .high(Double.parseDouble(k.getHigh()))
                .low(Double.parseDouble(k.getLow()))
                .close(Double.parseDouble(k.getClose()))
                .volume(Double.parseDouble(k.getVolume()))
                .build();

        return Optional.of(event);
    }

    // Converts Binance intervals ("1m", "1h", "1d") to TradingView UDF format ("1", "60", "1D")
    private String mapResolution(String interval) {
        if (interval == null) return "1";
        return switch (interval) {
            case "1m" -> "1";
            case "5m" -> "5";
            case "15m" -> "15";
            case "1h" -> "60";
            case "1d" -> "1D";
            case "1w" -> "1W";
            default -> interval;
        };
    }
}