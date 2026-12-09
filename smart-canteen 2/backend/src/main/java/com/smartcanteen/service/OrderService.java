package com.smartcanteen.service;

import com.smartcanteen.domain.MenuItem;
import com.smartcanteen.domain.Order;
import com.smartcanteen.domain.User;
import com.smartcanteen.dto.OrderDtos;
import com.smartcanteen.exception.ApiException;
import com.smartcanteen.repo.MenuRepository;
import com.smartcanteen.repo.OrderRepository;
import com.smartcanteen.repo.UserRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private static final Map<Order.Status, Set<Order.Status>> ALLOWED_TRANSITIONS = Map.of(
            Order.Status.NEW, Set.of(Order.Status.ON_STOVE, Order.Status.CANCELLED),
            Order.Status.ON_STOVE, Set.of(Order.Status.READY, Order.Status.CANCELLED),
            Order.Status.READY, Set.of(Order.Status.PICKED_UP),
            Order.Status.PICKED_UP, Set.of(),
            Order.Status.CANCELLED, Set.of());

    private final OrderRepository orderRepository;
    private final MenuRepository menuRepository;
    private final UserRepository userRepository;

    public OrderService(
            OrderRepository orderRepository,
            MenuRepository menuRepository,
            UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.menuRepository = menuRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Order createOrder(String customerEmail, OrderDtos.CreateOrderRequest request) {
        int serverTotal = 0;
        int maxPrepMinutes = 5;
        List<String> summaryParts = new ArrayList<>();

        for (OrderDtos.OrderItemInput input : request.items()) {
            MenuItem dish = menuRepository
                    .findById(input.menuItemId())
                    .orElseThrow(() -> new ApiException(
                            HttpStatus.BAD_REQUEST, "Menu item #" + input.menuItemId() + " does not exist."));
            if (!dish.available) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST, dish.name + " is currently sold out.");
            }
            serverTotal += dish.price * input.quantity();
            if (dish.prepTimeMinutes != null && dish.prepTimeMinutes > maxPrepMinutes) {
                maxPrepMinutes = dish.prepTimeMinutes;
            }
            summaryParts.add(dish.name + " x" + input.quantity());
        }

        String customerName = userRepository
                .findByEmailIgnoreCase(customerEmail)
                .map(u -> u.name)
                .orElse("Student");

        Order order = new Order();
        order.customerEmail = customerEmail;
        order.customerName = customerName;
        order.pickupSlot = request.pickupSlot().trim();
        order.total = serverTotal;
        order.estimatedPrepMinutes = maxPrepMinutes;
        order.itemSummary = String.join(", ", summaryParts);
        if (request.specialInstructions() != null && !request.specialInstructions().isBlank()) {
            order.specialInstructions = request.specialInstructions().trim();
        }
        order.status = Order.Status.NEW;

        return orderRepository.save(order);
    }

    public List<Order> getCustomerOrders(String customerEmail) {
        return orderRepository.findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(customerEmail);
    }

    public List<Order> getKitchenQueue() {
        return orderRepository.findByStatusInOrderByCreatedAtAsc(
                List.of(Order.Status.NEW, Order.Status.ON_STOVE, Order.Status.READY));
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Order updateStatus(Long orderId, Order.Status targetStatus) {
        Order order = orderRepository
                .findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found."));

        if (order.status == targetStatus) {
            return order;
        }
        Set<Order.Status> allowed = ALLOWED_TRANSITIONS.getOrDefault(order.status, Set.of());
        if (!allowed.contains(targetStatus)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot transition order from " + order.status + " to " + targetStatus + ".");
        }

        order.status = targetStatus;
        return orderRepository.save(order);
    }

    @Transactional
    public Order cancelCustomerOrder(Long orderId, String customerEmail) {
        Order order = orderRepository
                .findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found."));

        if (!order.customerEmail.equalsIgnoreCase(customerEmail)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only cancel your own orders.");
        }
        if (order.status != Order.Status.NEW) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Only newly placed orders can be cancelled before cooking begins.");
        }

        order.status = Order.Status.CANCELLED;
        return orderRepository.save(order);
    }
}
