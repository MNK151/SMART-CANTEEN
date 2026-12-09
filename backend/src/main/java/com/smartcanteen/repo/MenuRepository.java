package com.smartcanteen.repo;

import com.smartcanteen.domain.MenuItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuRepository extends JpaRepository<MenuItem, Long> {
    List<MenuItem> findAllByOrderByFeaturedDescIdAsc();
}
