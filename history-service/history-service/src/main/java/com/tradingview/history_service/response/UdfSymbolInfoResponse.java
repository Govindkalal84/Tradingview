package com.tradingview.history_service.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UdfSymbolInfoResponse {

    private String name;
    private String ticker;
    private String description;
    private String type;
    private String session;
    private String exchange;
    private String timezone;
    private int minmov;
    private int pricescale; // 100 = 2 decimal places ($100.50), 100000000 = 8 decimals

    @JsonProperty("has_intraday")
    private boolean hasIntraday;

    @JsonProperty("supported_resolutions")
    private List<String> supportedResolutions;

    @JsonProperty("has_no_volume")
    private boolean hasNoVolume;
}