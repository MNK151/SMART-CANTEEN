package com.smartcanteen.api;

import com.smartcanteen.domain.Order;
import com.smartcanteen.dto.OrderDtos;
import com.smartcanteen.service.OrderService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<Order> createOrder(@Valid @RequestBody OrderDtos.CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.createOrder(currentEmail(), request));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Order>> getMyOrders() {
        return ResponseEntity.ok(orderService.getCustomerOrders(currentEmail()));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Order> cancelMyOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.cancelCustomerOrder(id, currentEmail()));
    }

    @GetMapping("/kitchen")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<List<Order>> getKitchenQueue() {
        return ResponseEntity.ok(orderService.getKitchenQueue());
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<Order> updateStatus(
            @PathVariable Long id, @Valid @RequestBody OrderDtos.StatusChangeRequest request) {
        return ResponseEntity.ok(orderService.updateStatus(id, request.status()));
    }

    private String currentEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }
}
