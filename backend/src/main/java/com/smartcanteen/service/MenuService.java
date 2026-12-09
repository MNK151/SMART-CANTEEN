package com.smartcanteen.service;

import com.smartcanteen.domain.MenuItem;
import com.smartcanteen.dto.MenuItemRequest;
import com.smartcanteen.exception.ApiException;
import com.smartcanteen.repo.MenuRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class MenuService {

    private final MenuRepository menuRepository;

    public MenuService(MenuRepository menuRepository) {
        this.menuRepository = menuRepository;
    }

    public List<MenuItem> listAll() {
        return menuRepository.findAllByOrderByFeaturedDescIdAsc();
    }

    public MenuItem getById(Long id) {
        return menuRepository
                .findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Menu item not found."));
    }

    public MenuItem create(MenuItemRequest request) {
        MenuItem item = new MenuItem();
        applyRequest(item, request);
        return menuRepository.save(item);
    }

    public MenuItem update(Long id, MenuItemRequest request) {
        MenuItem item = getById(id);
        applyRequest(item, request);
        return menuRepository.save(item);
    }

    public MenuItem toggleAvailability(Long id) {
        MenuItem item = getById(id);
        item.available = !item.available;
        return menuRepository.save(item);
    }

    public void delete(Long id) {
        if (!menuRepository.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Menu item not found.");
        }
        menuRepository.deleteById(id);
    }

    private void applyRequest(MenuItem item, MenuItemRequest request) {
        item.name = request.name().trim();
        item.category = request.category().trim().toUpperCase();
        item.description = request.description() != null ? request.description().trim() : "";
        item.emoji = (request.emoji() != null && !request.emoji().isBlank()) ? request.emoji().trim() : "🍽️";
        item.price = request.price();
        item.available = request.available() == null || request.available();
        item.dietaryTag = (request.dietaryTag() != null && !request.dietaryTag().isBlank())
                ? request.dietaryTag().trim().toUpperCase()
                : "VEG";
        item.prepTimeMinutes = request.prepTimeMinutes() != null ? request.prepTimeMinutes() : 10;
        item.featured = Boolean.TRUE.equals(request.featured());
        item.calories = request.calories();
    }
}
