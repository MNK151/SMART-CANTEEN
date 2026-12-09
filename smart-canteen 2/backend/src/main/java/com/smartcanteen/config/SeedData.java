package com.smartcanteen.config;

import com.smartcanteen.domain.MenuItem;
import com.smartcanteen.domain.Order;
import com.smartcanteen.domain.User;
import com.smartcanteen.repo.MenuRepository;
import com.smartcanteen.repo.OrderRepository;
import com.smartcanteen.repo.UserRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SeedData {

    @Bean
    public CommandLineRunner seedDatabase(
            UserRepository users,
            MenuRepository menus,
            OrderRepository orders,
            PasswordEncoder encoder) {
        return args -> {
            if (users.count() == 0) {
                users.saveAll(List.of(
                        new User("student@campus.test", "Aarav Patel", encoder.encode("password"), User.Role.STUDENT),
                        new User("staff@campus.test", "Chef Rohan", encoder.encode("password"), User.Role.STAFF),
                        new User("admin@campus.test", "Canteen Admin", encoder.encode("password"), User.Role.ADMIN)));
            }

            if (menus.count() == 0) {
                menus.saveAll(List.of(
                        new MenuItem(
                                "Campus Masala Bowl",
                                "MEALS",
                                "Steamed basmati rice, spiced dal tadka, roasted vegetables, and fresh mint chutney.",
                                "🍛",
                                85,
                                "VEG",
                                12,
                                true,
                                540),
                        new MenuItem(
                                "Paneer Kathi Roll",
                                "SNACKS",
                                "Char-grilled smoky paneer, crunchy peppers, and tangy green chutney in a flaky paratha.",
                                "🌯",
                                70,
                                "VEG",
                                8,
                                true,
                                410),
                        new MenuItem(
                                "Classic Cold Coffee",
                                "BEVERAGES",
                                "Double-shot cold brew blended with chilled milk and dark cocoa foam.",
                                "🧋",
                                55,
                                "VEG",
                                4,
                                false,
                                210),
                        new MenuItem(
                                "Mango Cheesecake Cup",
                                "DESSERTS",
                                "Velvety cream cheese layered over biscuit crumble with Alphonso mango compote.",
                                "🍰",
                                95,
                                "VEG",
                                5,
                                true,
                                360),
                        new MenuItem(
                                "Chilli Garlic Noodles",
                                "MEALS",
                                "High-flame wok-tossed noodles with crisp bell peppers, bok choy, and toasted sesame.",
                                "🍜",
                                90,
                                "VEGAN",
                                11,
                                false,
                                470),
                        new MenuItem(
                                "Peri-Peri Chicken Wrap",
                                "SNACKS",
                                "Grilled herb chicken strips, slaw, and smoky peri-peri mayo wrapped to go.",
                                "🌮",
                                110,
                                "NON_VEG",
                                10,
                                true,
                                490),
                        new MenuItem(
                                "Mint Masala Lemonade",
                                "BEVERAGES",
                                "Freshly squeezed lime, crushed garden mint, roasted cumin, and sparkling fizz.",
                                "🍋",
                                35,
                                "VEGAN",
                                3,
                                false,
                                85),
                        new MenuItem(
                                "Warm Choco Lava Brownie",
                                "DESSERTS",
                                "Rich dark chocolate fudge brownie with a molten ganache center.",
                                "🍫",
                                75,
                                "VEG",
                                6,
                                false,
                                390)));
            }

            if (orders.count() == 0) {
                Instant now = Instant.now();

                Order o1 = new Order();
                o1.orderNumber = "SC-1041";
                o1.customerEmail = "student@campus.test";
                o1.customerName = "Aarav Patel";
                o1.pickupSlot = "12:00 PM";
                o1.status = Order.Status.PICKED_UP;
                o1.itemSummary = "Campus Masala Bowl x1, Mint Masala Lemonade x1";
                o1.total = 120;
                o1.estimatedPrepMinutes = 12;
                o1.createdAt = now.minus(95, ChronoUnit.MINUTES);

                Order o2 = new Order();
                o2.orderNumber = "SC-1042";
                o2.customerEmail = "student@campus.test";
                o2.customerName = "Aarav Patel";
                o2.pickupSlot = "1:00 PM";
                o2.status = Order.Status.READY;
                o2.itemSummary = "Paneer Kathi Roll x1, Classic Cold Coffee x1";
                o2.specialInstructions = "Less ice in cold coffee";
                o2.total = 125;
                o2.estimatedPrepMinutes = 8;
                o2.createdAt = now.minus(24, ChronoUnit.MINUTES);

                Order o3 = new Order();
                o3.orderNumber = "SC-1043";
                o3.customerEmail = "student@campus.test";
                o3.customerName = "Aarav Patel";
                o3.pickupSlot = "1:00 PM";
                o3.status = Order.Status.ON_STOVE;
                o3.itemSummary = "Chilli Garlic Noodles x1, Mango Cheesecake Cup x1";
                o3.specialInstructions = "Extra chilli oil on the side";
                o3.total = 185;
                o3.estimatedPrepMinutes = 11;
                o3.createdAt = now.minus(11, ChronoUnit.MINUTES);

                Order o4 = new Order();
                o4.orderNumber = "SC-1044";
                o4.customerEmail = "student@campus.test";
                o4.customerName = "Aarav Patel";
                o4.pickupSlot = "2:00 PM";
                o4.status = Order.Status.NEW;
                o4.itemSummary = "Peri-Peri Chicken Wrap x1, Mint Masala Lemonade x2";
                o4.total = 180;
                o4.estimatedPrepMinutes = 10;
                o4.createdAt = now.minus(4, ChronoUnit.MINUTES);

                orders.saveAll(List.of(o1, o2, o3, o4));
            }
        };
    }
}
