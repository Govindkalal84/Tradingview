package com.tradingview.market_ingestion_service.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class BinanceKlineMessage {

    @JsonProperty("s")
    private String symbol;

    @JsonProperty("k")
    private KlineData kline;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class KlineData {

        @JsonProperty("t")
        private Long startTimeMs; // Candle start time in milliseconds

        @JsonProperty("i")
        private String interval;  // e.g., "1m"

        @JsonProperty("o")
        private String open;

        @JsonProperty("h")
        private String high;

        @JsonProperty("l")
        private String low;

        @JsonProperty("c")
        private String close;

        @JsonProperty("v")
        private String volume;

        @JsonProperty("x")
        private boolean closed;   // True when the 1-minute bar finishes
    }
}