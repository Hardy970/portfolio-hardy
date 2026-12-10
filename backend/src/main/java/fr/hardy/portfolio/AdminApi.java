package fr.hardy.portfolio;

import jakarta.validation.Valid;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import java.util.Locale;
import javax.imageio.ImageIO;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import static fr.hardy.portfolio.PortfolioContent.*;

@RestController
@RequestMapping("/api/admin")
class AdminApi {
    private final PortfolioStore store;

    AdminApi(PortfolioStore store) {
        this.store = store;
    }

    @PutMapping("/profile")
    Profile updateProfile(@Valid @RequestBody Profile profile) {
        store.saveProfile(profile);
        return profile;
    }

    @PostMapping("/projects")
    @ResponseStatus(HttpStatus.CREATED)
    Project createProject(@Valid @RequestBody Project project) {
        return store.createProject(project);
    }

    @PutMapping("/projects/{id}")
    Project updateProject(@PathVariable long id, @Valid @RequestBody Project project) {
        if (!store.updateProject(id, project)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return project.withId(id);
    }

    @DeleteMapping("/projects/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteProject(@PathVariable long id) {
        if (!store.deleteProject(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }

    @GetMapping("/messages")
    List<ContactMessage> messages() {
        return store.messages();
    }

    @PostMapping(path = "/media", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    UploadedImage upload(@RequestParam("file") MultipartFile file) throws IOException {
        var image = validateImage(file.getBytes());
        return new UploadedImage("/api/media/" + store.saveImage(image));
    }

    private Image validateImage(byte[] data) {
        try (var input = ImageIO.createImageInputStream(new ByteArrayInputStream(data))) {
            var readers = ImageIO.getImageReaders(input);
            if (readers.hasNext()) {
                var reader = readers.next();
                try {
                    reader.setInput(input);
                    var format = reader.getFormatName().toLowerCase(Locale.ROOT);
                    if (format.equals("png") || format.equals("jpeg")) {
                        long pixels = (long) reader.getWidth(0) * reader.getHeight(0);
                        if (pixels > 0 && pixels <= 24_000_000) {
                            reader.read(0);
                            return new Image("image/" + format, data);
                        }
                    }
                } finally {
                    reader.dispose();
                }
            }
        } catch (IOException error) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Image illisible", error);
        }
        throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Image JPEG ou PNG attendue");
    }

    record UploadedImage(String url) {}
}
