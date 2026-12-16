package com.tradingview.market_streaming_service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CandleUpdateEvent {
    private String symbol;       // e.g., "BTCUSDT"
    private String resolution;   // e.g., "1", "5", "1D"
    private Long time;           // UNIX epoch seconds
    private Double open;
    private Double high;
    private Double low;
    private Double close;
    private Double volume;
}