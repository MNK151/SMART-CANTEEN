package com.smartcanteen.service;

import com.smartcanteen.domain.Order;
import com.smartcanteen.repo.OrderRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    private static final List<String> STANDARD_SLOTS = List.of(
            "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM");
    private static final Pattern ITEM_PATTERN = Pattern.compile("^(.*?)\\s+x(\\d+)$");

    private final OrderRepository orderRepository;

    public AdminService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public Map<String, Object> getAnalytics() {
        List<Order> allOrders = orderRepository.findAll();

        long activeOrdersCount = allOrders.stream()
                .filter(o -> o.status != Order.Status.CANCELLED)
                .count();

        long liveQueueCount = allOrders.stream()
                .filter(o -> o.status == Order.Status.NEW
                        || o.status == Order.Status.ON_STOVE
                        || o.status == Order.Status.READY)
                .count();

        int totalRevenue = allOrders.stream()
                .filter(o -> o.status != Order.Status.CANCELLED)
                .mapToInt(o -> o.total != null ? o.total : 0)
                .sum();

        double avgPrep = allOrders.stream()
                .filter(o -> o.status != Order.Status.CANCELLED && o.estimatedPrepMinutes != null)
                .mapToInt(o -> o.estimatedPrepMinutes)
                .average()
                .orElse(12.0);

        Map<Order.Status, Long> statusCounts = new LinkedHashMap<>();
        for (Order.Status s : Order.Status.values()) {
            statusCounts.put(s, 0L);
        }
        for (Order order : allOrders) {
            statusCounts.merge(order.status, 1L, Long::sum);
        }

        List<Map<String, Object>> statuses = new ArrayList<>();
        statusCounts.forEach((status, count) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("status", status.name());
            row.put("name", formatStatusLabel(status));
            row.put("value", count);
            statuses.add(row);
        });

        Map<String, Long> slotCounts = new LinkedHashMap<>();
        for (String slot : STANDARD_SLOTS) {
            slotCounts.put(slot, 0L);
        }
        for (Order order : allOrders) {
            if (order.status != Order.Status.CANCELLED && order.pickupSlot != null) {
                slotCounts.merge(order.pickupSlot, 1L, Long::sum);
            }
        }
        List<Map<String, Object>> peakHours = new ArrayList<>();
        slotCounts.forEach((slot, count) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("hour", slot.replace(":00 ", " "));
            row.put("orders", count);
            peakHours.add(row);
        });

        Map<String, Integer> itemQuantities = new HashMap<>();
        for (Order order : allOrders) {
            if (order.status == Order.Status.CANCELLED || order.itemSummary == null) {
                continue;
            }
            for (String part : order.itemSummary.split(",")) {
                String trimmed = part.trim();
                Matcher matcher = ITEM_PATTERN.matcher(trimmed);
                if (matcher.matches()) {
                    String dishName = matcher.group(1).trim();
                    int qty = Integer.parseInt(matcher.group(2));
                    itemQuantities.merge(dishName, qty, Integer::sum);
                } else if (!trimmed.isEmpty()) {
                    itemQuantities.merge(trimmed, 1, Integer::sum);
                }
            }
        }

        List<Map<String, Object>> topItems = itemQuantities.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue(Comparator.reverseOrder()))
                .limit(5)
                .map(entry -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("name", entry.getKey());
                    row.put("quantity", entry.getValue());
                    return row;
                })
                .toList();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("ordersToday", activeOrdersCount);
        response.put("liveQueueCount", liveQueueCount);
        response.put("totalRevenue", totalRevenue);
        response.put("avgPrepTimeMinutes", Math.round(avgPrep));
        response.put("statuses", statuses);
        response.put("peakHours", peakHours);
        response.put("topItems", topItems);
        return response;
    }

    private String formatStatusLabel(Order.Status status) {
        return switch (status) {
            case NEW -> "New Orders";
            case ON_STOVE -> "On the Stove";
            case READY -> "Ready for Pickup";
            case PICKED_UP -> "Picked Up";
            case CANCELLED -> "Cancelled";
        };
    }
}
