package com.smartcanteen.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "menu_items")
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false, length = 120)
    public String name;

    @Column(nullable = false, length = 40)
    public String category; // MEALS, SNACKS, BEVERAGES, DESSERTS

    @Column(length = 300)
    public String description;

    @Column(length = 16)
    public String emoji = "🍽️";

    @Column(nullable = false)
    public Integer price;

    @Column(nullable = false)
    public boolean available = true;

    @Column(nullable = false, length = 20)
    public String dietaryTag = "VEG"; // VEG, NON_VEG, VEGAN

    @Column(nullable = false)
    public Integer prepTimeMinutes = 10;

    @Column(nullable = false)
    public boolean featured = false;

    public Integer calories;

    public MenuItem() {}

    public MenuItem(String name, String category, String description, String emoji, Integer price) {
        this.name = name;
        this.category = category;
        this.description = description;
        this.emoji = emoji;
        this.price = price;
    }

    public MenuItem(
            String name,
            String category,
            String description,
            String emoji,
            Integer price,
            String dietaryTag,
            Integer prepTimeMinutes,
            boolean featured,
            Integer calories) {
        this(name, category, description, emoji, price);
        this.dietaryTag = dietaryTag != null ? dietaryTag : "VEG";
        this.prepTimeMinutes = prepTimeMinutes != null ? prepTimeMinutes : 10;
        this.featured = featured;
        this.calories = calories;
    }
}
