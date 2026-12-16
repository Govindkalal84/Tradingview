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
public class UdfConfigResponse {

    @JsonProperty("supports_search")
    private boolean supportsSearch;

    @JsonProperty("supports_group_request")
    private boolean supportsGroupRequest;

    @JsonProperty("supported_resolutions")
    private List<String> supportedResolutions;

    @JsonProperty("supports_marks")
    private boolean supportsMarks;

    @JsonProperty("supports_timescale_marks")
    private boolean supportsTimescaleMarks;

    @JsonProperty("supports_time")
    private boolean supportsTime;
}