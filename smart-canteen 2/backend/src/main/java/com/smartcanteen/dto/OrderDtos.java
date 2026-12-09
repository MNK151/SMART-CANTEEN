package com.smartcanteen.dto;

import com.smartcanteen.domain.Order;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {}

    public record OrderItemInput(
            @NotNull(message = "Menu item ID is required")
            Long menuItemId,
            @NotNull(message = "Quantity is required")
            @Min(value = 1, message = "Quantity must be at least 1")
            @Max(value = 25, message = "Maximum 25 units per dish")
            Integer quantity) {}

    public record CreateOrderRequest(
            @NotBlank(message = "Pickup slot is required")
            @Size(max = 40)
            String pickupSlot,
            @NotEmpty(message = "Order must contain at least one item")
            @Valid
            List<OrderItemInput> items,
            @Size(max = 300, message = "Special instructions cannot exceed 300 characters")
            String specialInstructions) {}

    public record StatusChangeRequest(
            @NotNull(message = "Status is required")
            Order.Status status) {}
}
