package com.inventory.controller;

import com.inventory.entity.Category;
import com.inventory.repository.CategoryRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {
    private final CategoryRepository repository;
    public CategoryController(CategoryRepository repository) { this.repository = repository; }

    @GetMapping
    public List<Category> getAll() { return repository.findAll(); }

    @PostMapping
    public Category add(@RequestBody Category category) { category.setId(null); return repository.save(category); }

    @PutMapping("/{id}")
    public Category update(@PathVariable Long id, @RequestBody Category category) {
        Category old = repository.findById(id).orElseThrow(() -> new RuntimeException("Category not found"));
        old.setName(category.getName());
        old.setDescription(category.getDescription());
        return repository.save(old);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { repository.deleteById(id); }
}
