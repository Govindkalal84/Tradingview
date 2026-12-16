package com.tradingview.history_service.config;

import com.tradingview.history_service.model.Candle;
import com.tradingview.history_service.repository.CandleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final CandleRepository candleRepository;

    @Override
    public void run(String... args) {
        if (candleRepository.count() == 0) {
            List<Candle> sampleBars = List.of(
                    Candle.builder().symbol("BTCUSDT").resolution("1D").time(1700006400L).open(91000.0).high(92500.0).low(90500.0).close(92000.0).volume(1200.0).build(),
                    Candle.builder().symbol("BTCUSDT").resolution("1D").time(1700092800L).open(92000.0).high(93800.0).low(91800.0).close(93500.0).volume(1450.0).build(),
                    Candle.builder().symbol("BTCUSDT").resolution("1D").time(1700179200L).open(93500.0).high(94200.0).low(92900.0).close(93100.0).volume(1100.0).build(),
                    Candle.builder().symbol("BTCUSDT").resolution("1D").time(1700265600L).open(93100.0).high(95000.0).low(93000.0).close(94800.0).volume(1800.0).build(),
                    Candle.builder().symbol("BTCUSDT").resolution("1D").time(1700352000L).open(94800.0).high(96200.0).low(94500.0).close(95900.0).volume(2100.0).build()
            );

            candleRepository.saveAll(sampleBars);
            System.out.println(">>> Sample BTCUSDT candles seeded successfully into PostgreSQL! <<<");
        }
    }
}