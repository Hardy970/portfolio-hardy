package fr.hardy.portfolio;

import jakarta.validation.Valid;
import java.security.Principal;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import static fr.hardy.portfolio.PortfolioContent.*;

@RestController
@RequestMapping("/api")
class PublicApi {
    private final PortfolioStore store;
    private final ContactDelivery contactDelivery;
    private final ApplicationAvailability availability;

    PublicApi(PortfolioStore store, ContactDelivery contactDelivery, ApplicationAvailability availability) {
        this.store = store;
        this.contactDelivery = contactDelivery;
        this.availability = availability;
    }

    @GetMapping("/health")
    ResponseEntity<Void> health() {
        return availability.getReadinessState() == ReadinessState.ACCEPTING_TRAFFIC
                ? ResponseEntity.ok().build()
                : ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
    }

    @GetMapping("/projects")
    List<Project> projects() {
        return store.projects();
    }

    @GetMapping("/profile")
    Profile profile() {
        return store.profile().orElseThrow();
    }

    @GetMapping("/session")
    Session session(Principal principal) {
        return new Session(principal == null ? null : principal.getName());
    }

    @GetMapping("/csrf")
    Csrf csrf(CsrfToken token) {
        return new Csrf(token.getHeaderName(), token.getToken());
    }

    @PostMapping("/contact")
    @ResponseStatus(HttpStatus.CREATED)
    void contact(@Valid @RequestBody ContactInput message) {
        store.saveMessage(message);
        contactDelivery.notifyOwner(message, profile().email());
    }

    @PostMapping(path = "/contact/github-pages", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    void githubPagesContact(@Valid @RequestBody ContactInput message) {
        contact(message);
    }

    @GetMapping("/media/{id}")
    ResponseEntity<byte[]> media(@PathVariable UUID id) {
        return store.image(id).map(image -> ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.contentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic().immutable())
                .body(image.content())).orElseGet(() -> ResponseEntity.notFound().build());
    }

    record Session(String username) {}
    record Csrf(String headerName, String token) {}
}
