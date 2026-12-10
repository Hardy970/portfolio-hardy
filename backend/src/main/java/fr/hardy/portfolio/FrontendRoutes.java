package fr.hardy.portfolio;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
class FrontendRoutes {
    @GetMapping({"/{page:admin|projets|contact}", "/{page:admin|projets|contact}/"})
    String page(@PathVariable String page) {
        return "forward:/" + page + "/index.html";
    }
}
