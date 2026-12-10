package fr.hardy.portfolio;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

final class PortfolioContent {
    private static final String WEB_LINK = "https?://[^\\s]+";
    private static final String IMAGE_LINK = "(?:images/[^\\s]+|/api/media/[0-9a-f-]{36}|" + WEB_LINK + ")";

    private PortfolioContent() {}

    record Profile(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Size(max = 100) String pageTitle,
            @NotBlank @Size(max = 800) String intro,
            @NotNull @Size(max = 8) List<@NotBlank @Size(max = 1500) String> about,
            @NotBlank @Size(max = 500) @Pattern(regexp = IMAGE_LINK) String portraitUrl,
            @NotBlank @Size(max = 500) @Pattern(regexp = IMAGE_LINK) String defaultProjectImageUrl,
            @NotBlank @Email @Size(max = 254) String email,
            @Size(max = 500) @Pattern(regexp = WEB_LINK + "|") String linkedinUrl,
            @Size(max = 500) @Pattern(regexp = WEB_LINK + "|") String githubUrl) {}

    record Project(
            Long id,
            @NotBlank @Size(max = 140) String title,
            @NotBlank @Size(max = 5000) String description,
            @NotNull @Size(max = 20) List<@NotBlank @Size(max = 500) @Pattern(regexp = IMAGE_LINK) String> images,
            @NotNull @Size(max = 20) List<@NotBlank @Size(max = 50) String> languages,
            @Size(max = 500) @Pattern(regexp = WEB_LINK + "|") String githubUrl,
            int weight,
            boolean demo) {
        Project withId(Long value) {
            return new Project(value, title, description, images, languages, githubUrl, weight, demo);
        }
    }

    record ContactInput(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(max = 5000) String message) {}

    record ContactMessage(long id, String name, String email, String message, Instant receivedAt) {}

    record Image(String contentType, byte[] content) {}
}
