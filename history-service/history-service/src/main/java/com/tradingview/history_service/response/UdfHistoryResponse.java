package com.tradingview.history_service.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UdfHistoryResponse {

    private String s;            // Status: "ok" or "no_data"
    private List<Long> t;        // Bar timestamps (UNIX epoch seconds)
    private List<Double> o;      // Open prices
    private List<Double> h;      // High prices
    private List<Double> l;      // Low prices
    private List<Double> c;      // Close prices
    private List<Double> v;      // Volumes
    private Long nextTime;       // Optional: timestamp of next available bar if "no_data"
}