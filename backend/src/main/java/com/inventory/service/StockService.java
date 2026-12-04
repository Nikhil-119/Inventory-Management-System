package com.inventory.service;

import com.inventory.dto.StockRequest;
import com.inventory.entity.Product;
import com.inventory.entity.StockTransaction;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.StockTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class StockService {
    private final ProductRepository productRepository;
    private final StockTransactionRepository transactionRepository;

    public StockService(ProductRepository productRepository, StockTransactionRepository transactionRepository) {
        this.productRepository = productRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public StockTransaction updateStock(StockRequest request, String type) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if ("OUT".equals(type) && product.getQuantity() < request.getQuantity()) {
            throw new RuntimeException("Insufficient stock available");
        }

        if ("IN".equals(type)) {
            product.setQuantity(product.getQuantity() + request.getQuantity());
        } else {
            product.setQuantity(product.getQuantity() - request.getQuantity());
        }

        productRepository.save(product);

        StockTransaction transaction = new StockTransaction();
        transaction.setProduct(product);
        transaction.setTransactionType(type);
        transaction.setQuantity(request.getQuantity());
        transaction.setRemarks(request.getRemarks());

        return transactionRepository.save(transaction);
    }

    public List<StockTransaction> getHistory() {
        return transactionRepository.findAllByOrderByTransactionDateDesc();
    }
}
