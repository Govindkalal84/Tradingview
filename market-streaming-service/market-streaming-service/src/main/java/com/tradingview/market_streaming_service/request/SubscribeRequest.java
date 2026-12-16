package com.tradingview.market_streaming_service.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubscribeRequest {
    private String action;       // "subscribe" or "unsubscribe"
    private String symbol;       // e.g., "BTCUSDT"
    private String resolution;   // e.g., "1", "1D"
}