package com.laputina.ordertracker.controller;

import com.laputina.ordertracker.model.Order;
import com.laputina.ordertracker.model.ProductStage;
import com.laputina.ordertracker.service.OrderService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // GET all orders
    @GetMapping
    public List<Order> getOrders(
            @RequestParam(required = false) String query
    ) {
        return orderService.searchOrders(query);
    }

    // GET order by id
    @GetMapping("/{id}")
    public Order getOrderById(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }

    // CREATE order
    @PostMapping
    public Order createOrder(@RequestBody Order order) {
        return orderService.createOrder(order);
    }

    // UPDATE full order
    @PutMapping("/{id}")
    public Order updateOrder(
            @PathVariable Long id,
            @RequestBody Order order
    ) {
        return orderService.updateOrder(id, order);
    }

    // UPDATE only stage
    @PatchMapping("/{id}/stage")
    public Order updateStage(
            @PathVariable Long id,
            @RequestParam ProductStage stage
    ) {
        return orderService.updateStage(id, stage);

    }

    // DELETE order
    @DeleteMapping("/{id}")
    public void deleteOrder(@PathVariable Long id) {
        orderService.deleteOrder(id);
    }

}