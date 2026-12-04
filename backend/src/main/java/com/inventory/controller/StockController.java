package com.inventory.controller;

import com.inventory.dto.StockRequest;
import com.inventory.entity.StockTransaction;
import com.inventory.service.StockService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/stock")
public class StockController {
    private final StockService stockService;
    public StockController(StockService stockService) { this.stockService = stockService; }

    @PostMapping("/in")
    public StockTransaction stockIn(@Valid @RequestBody StockRequest request) {
        return stockService.updateStock(request, "IN");
    }

    @PostMapping("/out")
    public StockTransaction stockOut(@Valid @RequestBody StockRequest request) {
        return stockService.updateStock(request, "OUT");
    }

    @GetMapping("/history")
    public List<StockTransaction> history() { return stockService.getHistory(); }
}
