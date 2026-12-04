package com.inventory.controller;

import com.inventory.repository.ProductRepository;
import com.inventory.repository.SupplierRepository;
import com.inventory.repository.CategoryRepository;
import com.inventory.repository.StockTransactionRepository;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final ProductRepository products;
    private final SupplierRepository suppliers;
    private final CategoryRepository categories;
    private final StockTransactionRepository transactions;

    public DashboardController(ProductRepository products, SupplierRepository suppliers,
                               CategoryRepository categories, StockTransactionRepository transactions) {
        this.products = products;
        this.suppliers = suppliers;
        this.categories = categories;
        this.transactions = transactions;
    }

    @GetMapping
    public Map<String, Object> getStats() {
        var allProducts = products.findAll();
        int totalUnits = allProducts.stream().mapToInt(p -> p.getQuantity()).sum();
        long lowStock = allProducts.stream().filter(p -> p.getQuantity() <= p.getMinimumStock()).count();

        return Map.of(
            "totalProducts", allProducts.size(),
            "totalUnits", totalUnits,
            "lowStockProducts", lowStock,
            "totalSuppliers", suppliers.count(),
            "totalCategories", categories.count(),
            "recentTransactions", transactions.findAllByOrderByTransactionDateDesc().stream().limit(5).toList()
        );
    }
}
