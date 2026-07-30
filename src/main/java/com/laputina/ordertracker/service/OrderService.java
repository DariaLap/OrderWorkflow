package com.laputina.ordertracker.service;

import com.laputina.ordertracker.model.Order;
import com.laputina.ordertracker.model.ProductStage;
import com.laputina.ordertracker.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    // GET all orders
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    // GET order by id
    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    // CREATE order
    public Order createOrder(Order order) {
        return orderRepository.save(order);
    }

    // UPDATE whole order
    public Order updateOrder(Long id, Order updatedOrder) {

        Order existingOrder = getOrderById(id);

        existingOrder.setCustomerAlias(updatedOrder.getCustomerAlias());
        existingOrder.setProductName(updatedOrder.getProductName());
        existingOrder.setQuantity(updatedOrder.getQuantity());
        existingOrder.setPrice(updatedOrder.getPrice());
        existingOrder.setDeadline(updatedOrder.getDeadline());
        existingOrder.setStage(updatedOrder.getStage());
        existingOrder.setNotes(updatedOrder.getNotes());

        return orderRepository.save(existingOrder);
    }

    // UPDATE only stage
    public Order updateStage(Long id, ProductStage stage) {

        Order order = getOrderById(id);

        order.setStage(stage);

        return orderRepository.save(order);
    }

    // DELETE order
    public void deleteOrder(Long id) {

        if (!orderRepository.existsById(id)) {
            throw new RuntimeException("Order not found");
        }

        orderRepository.deleteById(id);
    }

    //SEARCH
    public List<Order> searchOrders(String query) {

        if (query == null || query.isBlank()) {
            return orderRepository.findAll();
        }

        return orderRepository.search(query.trim());
    }
}