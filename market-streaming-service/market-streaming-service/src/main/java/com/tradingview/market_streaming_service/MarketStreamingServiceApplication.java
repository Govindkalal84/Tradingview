package com.tradingview.market_streaming_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MarketStreamingServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(MarketStreamingServiceApplication.class, args);
	}

}
