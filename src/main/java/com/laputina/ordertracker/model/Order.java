package com.laputina.ordertracker.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.Date;

@Entity
@Table(name = "orders")
@Getter
@Setter
public class Order {
    // id
    //customerAlias
    //productName
    //quantity
    //price
    //deadline
    //stage
    //notes
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Integer id;
    String customerAlias;
    String productName;
    Integer quantity;
    Double price;
    LocalDate deadline;
    @Enumerated(EnumType.STRING)
    ProductStage stage;
    String notes;


}