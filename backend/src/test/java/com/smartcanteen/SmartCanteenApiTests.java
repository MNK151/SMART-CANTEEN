package com.smartcanteen;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class SmartCanteenApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAs(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    @Test
    void publicMenuEndpointReturnsSeededDishes() throws Exception {
        mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").exists());
    }

    @Test
    void studentOrderComputesTotalServerSideAndAllowsCancelWhileNew() throws Exception {
        MvcResult menuResult = mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode firstItem = objectMapper.readTree(menuResult.getResponse().getContentAsString()).get(0);
        long itemId = firstItem.get("id").asLong();
        int unitPrice = firstItem.get("price").asInt();

        String studentToken = loginAs("student@campus.test", "password");

        MvcResult created = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "pickupSlot": "3:00 PM",
                                  "specialInstructions": "Extra mint chutney",
                                  "items": [
                                    { "menuItemId": %d, "quantity": 2 }
                                  ]
                                }
                                """.formatted(itemId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(unitPrice * 2))
                .andExpect(jsonPath("$.status").value("NEW"))
                .andReturn();

        long orderId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test
    void studentCannotAccessAdminAnalytics() throws Exception {
        String studentToken = loginAs("student@campus.test", "password");

        mockMvc.perform(get("/api/admin/analytics")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanAccessLiveAnalyticsAndCreateDish() throws Exception {
        String adminToken = loginAs("admin@campus.test", "password");

        mockMvc.perform(get("/api/admin/analytics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ordersToday").exists())
                .andExpect(jsonPath("$.totalRevenue").exists())
                .andExpect(jsonPath("$.topItems").isArray());

        mockMvc.perform(post("/api/menu")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Crispy Samosa Plate",
                                  "category": "SNACKS",
                                  "description": "Two golden samosas with tamarind and mint chutneys.",
                                  "emoji": "🥟",
                                  "price": 40,
                                  "dietaryTag": "VEGAN",
                                  "prepTimeMinutes": 6,
                                  "featured": false
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Crispy Samosa Plate"));
    }
}
