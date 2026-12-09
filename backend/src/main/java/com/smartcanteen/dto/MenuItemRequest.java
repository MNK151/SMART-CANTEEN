package com.smartcanteen.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MenuItemRequest(
        @NotBlank(message = "Dish name is required")
        @Size(max = 120, message = "Dish name must be at most 120 characters")
        String name,

        @NotBlank(message = "Category is required")
        @Size(max = 40)
        String category,

        @Size(max = 300, message = "Description must be at most 300 characters")
        String description,

        @Size(max = 16)
        String emoji,

        @NotNull(message = "Price is required")
        @Min(value = 1, message = "Price must be at least ₹1")
        @Max(value = 10000, message = "Price cannot exceed ₹10,000")
        Integer price,

        Boolean available,

        @Size(max = 20)
        String dietaryTag,

        @Min(value = 1, message = "Prep time must be at least 1 minute")
        @Max(value = 180, message = "Prep time cannot exceed 180 minutes")
        Integer prepTimeMinutes,

        Boolean featured,

        @Min(value = 0)
        @Max(value = 5000)
        Integer calories) {}
