package fr.hardy.portfolio;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import static fr.hardy.portfolio.PortfolioContent.*;

@Repository
class PortfolioStore {
    private final JdbcClient jdbc;
    private final ObjectMapper json;

    PortfolioStore(JdbcClient jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    Optional<Profile> profile() {
        return jdbc.sql("SELECT payload FROM portfolio_profile WHERE id = 1")
                .query((row, index) -> read(row.getString("payload"), Profile.class)).optional();
    }

    void createProfile(Profile profile) {
        jdbc.sql("INSERT INTO portfolio_profile (id, payload) VALUES (1, :payload)")
                .param("payload", write(profile)).update();
    }

    void saveProfile(Profile profile) {
        jdbc.sql("UPDATE portfolio_profile SET payload = :payload WHERE id = 1")
                .param("payload", write(profile)).update();
    }

    List<Project> projects() {
        return jdbc.sql("SELECT id, payload FROM portfolio_project ORDER BY id")
                .query((row, index) -> read(row.getString("payload"), Project.class).withId(row.getLong("id")))
                .list();
    }

    Project createProject(Project project) {
        var key = new GeneratedKeyHolder();
        jdbc.sql("INSERT INTO portfolio_project (payload) VALUES (:payload)")
                .param("payload", write(project.withId(null))).update(key);
        var id = (Number) Objects.requireNonNull(key.getKeys()).get("id");
        return project.withId(Objects.requireNonNull(id).longValue());
    }

    boolean updateProject(long id, Project project) {
        return jdbc.sql("UPDATE portfolio_project SET payload = :payload WHERE id = :id")
                .param("payload", write(project.withId(null))).param("id", id).update() == 1;
    }

    boolean deleteProject(long id) {
        return jdbc.sql("DELETE FROM portfolio_project WHERE id = :id").param("id", id).update() == 1;
    }

    void saveMessage(ContactInput contact) {
        jdbc.sql("""
                INSERT INTO portfolio_message (sender_name, sender_email, message)
                VALUES (:name, :email, :message)
                """).param("name", contact.name().strip())
                .param("email", contact.email().strip())
                .param("message", contact.message().strip()).update();
    }

    List<ContactMessage> messages() {
        return jdbc.sql("SELECT * FROM portfolio_message ORDER BY id DESC")
                .query((row, index) -> new ContactMessage(row.getLong("id"), row.getString("sender_name"),
                        row.getString("sender_email"), row.getString("message"),
                        row.getObject("received_at", OffsetDateTime.class).toInstant()))
                .list();
    }

    UUID saveImage(Image image) {
        var id = UUID.randomUUID();
        jdbc.sql("INSERT INTO portfolio_media (id, content_type, content) VALUES (:id, :type, :data)")
                .param("id", id).param("type", image.contentType()).param("data", image.content()).update();
        return id;
    }

    Optional<Image> image(UUID id) {
        return jdbc.sql("SELECT content_type, content FROM portfolio_media WHERE id = :id")
                .param("id", id)
                .query((row, index) -> new Image(row.getString("content_type"), row.getBytes("content")))
                .optional();
    }

    private String write(Object content) {
        try {
            return json.writeValueAsString(content);
        } catch (JsonProcessingException error) {
            throw new IllegalStateException("Impossible de sérialiser le contenu du portfolio", error);
        }
    }

    private <T> T read(String content, Class<T> type) {
        try {
            return json.readValue(content, type);
        } catch (JsonProcessingException error) {
            throw new IllegalStateException("Impossible de charger le contenu du portfolio", error);
        }
    }
}
