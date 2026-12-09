package com.smartcanteen.repo;

import com.smartcanteen.domain.Order;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(String email);

    List<Order> findByStatusInOrderByCreatedAtAsc(Collection<Order.Status> statuses);

    List<Order> findAllByOrderByCreatedAtDesc();

    @Query("select o.status, count(o) from Order o group by o.status")
    List<Object[]> countByStatus();
}
