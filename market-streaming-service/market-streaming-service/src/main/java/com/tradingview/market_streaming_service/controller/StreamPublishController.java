package com.tradingview.market_streaming_service.controller;

import com.tradingview.market_streaming_service.model.CandleUpdateEvent;
import com.tradingview.market_streaming_service.service.BroadcastService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/v1/stream")
@RequiredArgsConstructor
public class StreamPublishController {

    private final BroadcastService broadcastService;

    @PostMapping("/publish")
    public Mono<ResponseEntity<Void>> publishCandle(@RequestBody CandleUpdateEvent event) {
        broadcastService.publish(event);
        return Mono.just(ResponseEntity.accepted().build());
    }
}