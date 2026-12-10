package fr.hardy.portfolio;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import static fr.hardy.portfolio.PortfolioContent.*;

@Component
class PortfolioSeed implements ApplicationRunner {
    private final PortfolioStore store;
    private final ObjectMapper json;

    PortfolioSeed(PortfolioStore store, ObjectMapper json) {
        this.store = store;
        this.json = json;
    }

    @Override
    @Transactional(rollbackFor = IOException.class)
    public void run(ApplicationArguments arguments) throws IOException {
        if (store.profile().isPresent()) return;

        try (var profile = new ClassPathResource("seed/profile.json").getInputStream();
             var projects = new ClassPathResource("seed/projects.json").getInputStream()) {
            store.createProfile(json.readValue(profile, Profile.class));
            for (var project : json.readValue(projects, new TypeReference<List<Project>>() {})) {
                store.createProject(project);
            }
        }
    }
}
