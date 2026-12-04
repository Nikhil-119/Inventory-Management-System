package com.inventory.controller;

import com.inventory.entity.Supplier;
import com.inventory.repository.SupplierRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/suppliers")
public class SupplierController {
    private final SupplierRepository repository;
    public SupplierController(SupplierRepository repository) { this.repository = repository; }

    @GetMapping
    public List<Supplier> getAll() { return repository.findAll(); }

    @PostMapping
    public Supplier add(@RequestBody Supplier supplier) { supplier.setId(null); return repository.save(supplier); }

    @PutMapping("/{id}")
    public Supplier update(@PathVariable Long id, @RequestBody Supplier supplier) {
        Supplier old = repository.findById(id).orElseThrow(() -> new RuntimeException("Supplier not found"));
        old.setName(supplier.getName());
        old.setEmail(supplier.getEmail());
        old.setPhone(supplier.getPhone());
        old.setAddress(supplier.getAddress());
        return repository.save(old);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { repository.deleteById(id); }
}
