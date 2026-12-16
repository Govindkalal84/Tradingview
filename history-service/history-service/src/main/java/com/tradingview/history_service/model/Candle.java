package com.tradingview.history_service.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "candles",
        indexes = {
                @Index(name = "idx_symbol_res_time", columnList = "symbol, resolution, time")
        },
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_symbol_res_time", columnNames = {"symbol", "resolution", "time"})
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Candle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 30)
    private String symbol;       // e.g., "BTCUSDT", "AAPL"

    @Column(nullable = false, length = 10)
    private String resolution;   // e.g., "1", "5", "15", "60", "1D"

    @Column(nullable = false)
    private Long time;           // UNIX timestamp in seconds (TradingView standard)

    @Column(nullable = false)
    private Double open;

    @Column(nullable = false)
    private Double high;

    @Column(nullable = false)
    private Double low;

    @Column(nullable = false)
    private Double close;

    @Column(nullable = false)
    private Double volume;
}