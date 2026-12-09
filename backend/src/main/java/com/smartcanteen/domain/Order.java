package com.smartcanteen.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.concurrent.ThreadLocalRandom;

@Entity
@Table(name = "canteen_orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false, unique = true, length = 30)
    public String orderNumber;

    @Column(nullable = false, length = 40)
    public String pickupSlot;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public Status status = Status.NEW;

    @Column(nullable = false)
    public Integer total = 0;

    @Column(nullable = false, length = 1000)
    public String itemSummary;

    @Column(length = 300)
    public String specialInstructions;

    @Column(nullable = false)
    public Integer estimatedPrepMinutes = 12;

    @Column(nullable = false, length = 120)
    public String customerEmail;

    @Column(length = 100)
    public String customerName;

    @Column(nullable = false)
    public Instant createdAt = Instant.now();

    @Column(nullable = false)
    public Instant updatedAt = Instant.now();

    public Order() {
        this.orderNumber = "SC-" + ThreadLocalRandom.current().nextInt(1000, 9999);
    }

    @PreUpdate
    public void touchUpdatedAt() {
        this.updatedAt = Instant.now();
    }

    public enum Status {
        NEW,
        ON_STOVE,
        READY,
        PICKED_UP,
        CANCELLED
    }
}
