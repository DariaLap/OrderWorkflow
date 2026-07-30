package com.laputina.ordertracker.repository;

import com.laputina.ordertracker.model.Order;
import com.laputina.ordertracker.model.ProductStage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByStage(ProductStage stage);

    List<Order> findByCustomerAlias(String customerAlias);

    List<Order> findByProductName(String productName);

    List<Order> findByPriceGreaterThan(Double price);

    List<Order> findByPriceLessThan(Double price);

    @Query("""
    SELECT o
    FROM Order o
    WHERE LOWER(o.customerAlias) LIKE LOWER(CONCAT('%', :query, '%'))
       OR LOWER(o.productName) LIKE LOWER(CONCAT('%', :query, '%'))
       OR LOWER(o.notes) LIKE LOWER(CONCAT('%', :query, '%'))
""")
    List<Order> search(@Param("query") String query);
}