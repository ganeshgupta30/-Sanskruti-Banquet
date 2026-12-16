package com.sanskrutibanquet;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SanskrutiBanquetIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void publicCatalogEndpointsReturnSeededData() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("UP"));

        mockMvc.perform(get("/api/v1/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(6))));

        mockMvc.perform(get("/api/v1/packages"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(3)));

        mockMvc.perform(get("/api/v1/gallery"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(5)));

        mockMvc.perform(get("/index.html"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/admin.html"))
                .andExpect(status().isOk());
    }

    @Test
    void customerCanSubmitBookingAppointmentAndContactEnquiry() throws Exception {
        String futureDate = LocalDate.now().plusDays(15).toString();

        String bookingPayload = """
                {
                  "customerName": "Rajesh Sharma",
                  "mobile": "9820038072",
                  "email": "rajesh@example.com",
                  "eventType": "Wedding Reception",
                  "preferredDate": "%s",
                  "guests": 180,
                  "selectedPackage": "Royal Wedding & Reception",
                  "requirements": "Floral stage decor"
                }
                """.formatted(futureDate);

        mockMvc.perform(post("/api/v1/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.referenceCode", notNullValue()))
                .andExpect(jsonPath("$.data.status").value("PENDING"));

        String appointmentPayload = """
                {
                  "visitorName": "Priya Deshmukh",
                  "visitorPhone": "9876543210",
                  "visitDate": "%s",
                  "visitTime": "16:30:00",
                  "visitors": 3,
                  "message": "Inspecting main hall and dining area"
                }
                """.formatted(LocalDate.now().plusDays(3));

        mockMvc.perform(post("/api/v1/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(appointmentPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.referenceCode", notNullValue()))
                .andExpect(jsonPath("$.data.status").value("PENDING"));

        String contactPayload = """
                {
                  "name": "Amit Kulkarni",
                  "phone": "9812345678",
                  "email": "amit@example.com",
                  "subject": "Corporate Seminar Availability",
                  "message": "Looking for projector and lunch setup for 100 guests."
                }
                """;

        mockMvc.perform(post("/api/v1/contacts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(contactPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("NEW"));
    }

    @Test
    void invalidBookingPayloadReturnsValidationErrors() throws Exception {
        String invalidPayload = """
                {
                  "customerName": "A",
                  "mobile": "12345",
                  "email": "not-an-email",
                  "eventType": "",
                  "preferredDate": "2020-01-01",
                  "guests": 5,
                  "selectedPackage": ""
                }
                """;

        mockMvc.perform(post("/api/v1/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.data.customerName", notNullValue()))
                .andExpect(jsonPath("$.data.mobile", notNullValue()))
                .andExpect(jsonPath("$.data.email", notNullValue()))
                .andExpect(jsonPath("$.data.guests", notNullValue()));
    }

    @Test
    void adminEndpointsRequireJwtAndSupportFullLifecycle() throws Exception {
        // 1. Unauthenticated request is rejected with 401
        mockMvc.perform(get("/api/v1/bookings"))
                .andExpect(status().isUnauthorized());

        // 2. Authenticate as seeded admin
        String loginBody = """
                {
                  "username": "admin",
                  "password": "TestAdmin@123"
                }
                """;

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken", notNullValue()))
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginJson.path("data").path("accessToken").asText();
        String bearer = "Bearer " + token;

        // 3. Verify /auth/me
        mockMvc.perform(get("/api/v1/auth/me").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value("admin"))
                .andExpect(jsonPath("$.data.role").value("ROLE_ADMIN"));

        // 4. Create booking, check availability before/after confirmation
        String eventDate = LocalDate.now().plusDays(30).toString();
        mockMvc.perform(get("/api/v1/bookings/availability").param("date", eventDate))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.available").value(true));

        String bookingJson = """
                {
                  "customerName": "Neha Joshi",
                  "mobile": "9898989898",
                  "email": "neha@example.com",
                  "eventType": "Engagement Ceremony",
                  "preferredDate": "%s",
                  "guests": 120,
                  "selectedPackage": "Intimate Celebration"
                }
                """.formatted(eventDate);

        MvcResult createdBooking = mockMvc.perform(post("/api/v1/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingJson))
                .andExpect(status().isCreated())
                .andReturn();

        long bookingId = objectMapper.readTree(createdBooking.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(patch("/api/v1/bookings/{id}/status", bookingId)
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONFIRMED\",\"adminNotes\":\"Advance received\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CONFIRMED"));

        mockMvc.perform(get("/api/v1/bookings/availability").param("date", eventDate))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.available").value(false));

        // 5. Create & delete a gallery item as admin
        String galleryPayload = """
                {
                  "slug": "mandap-night",
                  "category": "Decoration",
                  "title": "Evening Mandap Lighting",
                  "description": "Warm fairy-light canopy and floral mandap setup.",
                  "imagePath": "images/decor.jpg",
                  "displayOrder": 10,
                  "active": true
                }
                """;

        MvcResult createdGallery = mockMvc.perform(post("/api/v1/gallery")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(galleryPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.slug").value("mandap-night"))
                .andReturn();

        long galleryId = objectMapper.readTree(createdGallery.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(delete("/api/v1/gallery/{id}", galleryId)
                        .header("Authorization", bearer))
                .andExpect(status().isOk());
    }
}
