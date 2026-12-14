package fr.hardy.portfolio;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.concurrent.atomic.AtomicReference;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasItem;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:portfolio-test;DB_CLOSE_DELAY=-1",
        "portfolio.admin.username=admin",
        "portfolio.admin.password=test-account-for-integration-only",
        "portfolio.mail.from=portfolio@example.test",
        "portfolio.mail.to=notifications@example.test"
})
@AutoConfigureMockMvc
@Import(PortfolioApiTest.MailTestConfig.class)
class PortfolioApiTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired RecordingSender mail;

    @Test
    void publicCatalogAndProfileAreSeededButInboxIsPrivate() throws Exception {
        mvc.perform(get("/api/health")).andExpect(status().isOk());
        mvc.perform(get("/api/projects")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThan(0)));
        mvc.perform(get("/api/profile")).andExpect(status().isOk())
                .andExpect(jsonPath("$.defaultProjectImageUrl").value("images/project-default.webp"));
        mvc.perform(get("/api/admin/messages")).andExpect(status().isUnauthorized());
    }

    @Test
    void githubPagesCanReadPublicDataWithoutAccessToTheSession() throws Exception {
        String githubPages = "https://hardy970.github.io";
        mvc.perform(get("/api/projects").header("Origin", githubPages))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", githubPages))
                .andExpect(header().doesNotExist("Access-Control-Allow-Credentials"));
        mvc.perform(get("/api/profile").header("Origin", githubPages))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", githubPages));
        mvc.perform(get("/api/profile").header("Origin", "https://unrelated.example"))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/session").header("Origin", githubPages))
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
        mvc.perform(options("/api/contact").header("Origin", githubPages)
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    void contactIsStoredAndNotifiesTheOwner() throws Exception {
        var message = """
                {"name":"Visiteur test","email":"visitor@example.test","message":"Bonjour depuis le formulaire."}
                """;
        mvc.perform(post("/api/contact").contentType(MediaType.APPLICATION_JSON).content(message))
                .andExpect(status().isForbidden());

        var visitor = new MockHttpSession();
        var token = token(visitor);
        mvc.perform(post("/api/contact").session(visitor).header(token.header(), token.value())
                        .contentType(MediaType.APPLICATION_JSON).content(message))
                .andExpect(status().isCreated());

        var sent = mail.lastMessage.get();
        assertEquals("notifications@example.test", sent.getTo()[0]);
        assertEquals("visitor@example.test", sent.getReplyTo());
        assertTrue(sent.getText().contains("Bonjour depuis le formulaire."));
        var admin = login();
        mvc.perform(get("/api/admin/messages").session(admin)).andExpect(status().isOk())
                .andExpect(jsonPath("$[*].email", hasItem("visitor@example.test")));
    }

    @Test
    void githubPagesCanSendAnAnonymousContactMessage() throws Exception {
        String githubPages = "https://hardy970.github.io";
        String path = "/api/contact/github-pages";
        var message = """
                {"name":"Visiteur GitHub Pages","email":"pages@example.test","message":"Bonjour depuis GitHub Pages."}
                """;

        mvc.perform(options(path).header("Origin", githubPages)
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", githubPages))
                .andExpect(header().doesNotExist("Access-Control-Allow-Credentials"));
        mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(message))
                .andExpect(status().isForbidden());
        mvc.perform(post(path).header("Origin", "https://unrelated.example")
                        .contentType(MediaType.APPLICATION_JSON).content(message))
                .andExpect(status().isForbidden());
        mvc.perform(post(path).header("Origin", githubPages)
                        .contentType(MediaType.APPLICATION_JSON).content(message))
                .andExpect(status().isCreated())
                .andExpect(header().string("Access-Control-Allow-Origin", githubPages));

        assertEquals("pages@example.test", mail.lastMessage.get().getReplyTo());
        mvc.perform(get("/api/admin/messages").session(login()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].email", hasItem("pages@example.test")));
    }

    @Test
    void adminCanManageProjectsAndUploadsUntilLogout() throws Exception {
        var admin = login();
        var token = token(admin);
        var picture = upload(admin, token);
        mvc.perform(get(picture)).andExpect(status().isOk()).andExpect(content().contentType("image/png"));

        var draft = json.createObjectNode()
                .put("title", "Projet de test")
                .put("description", "Créé par le test d’intégration")
                .put("weight", 50);
        draft.putArray("images").add(picture).add("images/portfolio.png");
        draft.putArray("languages").add("Java");
        var response = mvc.perform(post("/api/admin/projects").session(admin).header(token.header(), token.value())
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(draft)))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.images.length()").value(2));
        long id = body(response).get("id").asLong();

        draft.put("title", "Projet modifié");
        mvc.perform(put("/api/admin/projects/{id}", id).session(admin).header(token.header(), token.value())
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(draft)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Projet modifié"));

        mvc.perform(delete("/api/admin/projects/{id}", id).session(admin).header(token.header(), token.value()))
                .andExpect(status().isNoContent());

        var profile = json.readValue(mvc.perform(get("/api/profile")).andReturn().getResponse().getContentAsByteArray(),
                PortfolioContent.Profile.class);
        ObjectNode update = json.valueToTree(profile);
        update.put("portraitUrl", picture);
        mvc.perform(put("/api/admin/profile").session(admin).header(token.header(), token.value())
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(update)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.portraitUrl").value(picture));

        mvc.perform(post("/api/logout").session(admin).header(token.header(), token.value()))
                .andExpect(status().isNoContent());
        assertTrue(admin.isInvalid());
        mvc.perform(get("/api/admin/messages")).andExpect(status().isUnauthorized());
    }

    private MockHttpSession login() throws Exception {
        var session = new MockHttpSession();
        var token = token(session);
        var result = mvc.perform(post("/api/login").session(session).header(token.header(), token.value())
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .param("username", "admin").param("password", "test-account-for-integration-only"))
                .andExpect(status().isNoContent()).andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    private String upload(MockHttpSession session, Token token) throws Exception {
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(4, 4, BufferedImage.TYPE_INT_RGB), "png", bytes);
        var file = new MockMultipartFile("file", "test.png", "image/png", bytes.toByteArray());
        var result = mvc.perform(multipart("/api/admin/media").file(file)
                .session(session).header(token.header(), token.value())).andExpect(status().isCreated());
        return body(result).get("url").asText();
    }

    private Token token(MockHttpSession session) throws Exception {
        var data = body(mvc.perform(get("/api/csrf").session(session)).andExpect(status().isOk()));
        return new Token(data.get("headerName").asText(), data.get("token").asText());
    }

    private JsonNode body(ResultActions result) throws Exception {
        return json.readTree(result.andReturn().getResponse().getContentAsByteArray());
    }

    private record Token(String header, String value) {}

    @TestConfiguration(proxyBeanMethods = false)
    static class MailTestConfig {
        @Bean
        RecordingSender testMailSender() {
            return new RecordingSender();
        }
    }

    static class RecordingSender extends JavaMailSenderImpl {
        private final AtomicReference<SimpleMailMessage> lastMessage = new AtomicReference<>();

        @Override
        public void send(SimpleMailMessage message) {
            lastMessage.set(message);
        }
    }
}
