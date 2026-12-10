package fr.hardy.portfolio;

import jakarta.servlet.DispatcherType;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.util.matcher.AndRequestMatcher;
import org.springframework.security.web.util.matcher.RequestHeaderRequestMatcher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import static org.springframework.security.config.Customizer.withDefaults;

@Configuration
class SecurityConfig {
    private static final String PAGES_ORIGIN = "https://hardy970.github.io";
    private static final String PAGES_CONTACT_PATH = "/api/contact/github-pages";

    @Bean
    UrlBasedCorsConfigurationSource corsConfigurationSource() {
        var configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of(PAGES_ORIGIN));
        configuration.setAllowedMethods(List.of(HttpMethod.GET.name()));

        var contact = new CorsConfiguration();
        contact.setAllowedOrigins(List.of(PAGES_ORIGIN));
        contact.setAllowedMethods(List.of(HttpMethod.POST.name()));
        contact.setAllowedHeaders(List.of(HttpHeaders.CONTENT_TYPE));

        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/profile", configuration);
        source.registerCorsConfiguration("/api/projects", configuration);
        source.registerCorsConfiguration("/api/media/*", configuration);
        source.registerCorsConfiguration(PAGES_CONTACT_PATH, contact);
        return source;
    }

    @Bean
    InMemoryUserDetailsManager portfolioAdmin(
            @Value("${portfolio.admin.username:admin}") String username,
            @Value("${portfolio.admin.password:}") String password) {
        if (password.isBlank()) return new InMemoryUserDetailsManager();

        var encoder = PasswordEncoderFactories.createDelegatingPasswordEncoder();
        return new InMemoryUserDetailsManager(User.withUsername(username)
                .password(encoder.encode(password))
                .roles("ADMIN")
                .build());
    }

    @Bean
    SecurityFilterChain portfolioSecurity(HttpSecurity http) throws Exception {
        var pagesContact = new AndRequestMatcher(
                PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, PAGES_CONTACT_PATH),
                new RequestHeaderRequestMatcher(HttpHeaders.ORIGIN, PAGES_ORIGIN));

        return http
                .cors(withDefaults())
                .csrf(csrf -> csrf.ignoringRequestMatchers(pagesContact))
                .authorizeHttpRequests(auth -> auth
                        .dispatcherTypeMatchers(DispatcherType.ERROR, DispatcherType.FORWARD).permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/health", "/api/projects", "/api/profile",
                                "/api/csrf", "/api/session", "/api/media/*").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/contact", "/api/login", "/api/logout").permitAll()
                        .requestMatchers(pagesContact).permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/**").denyAll()
                        .anyRequest().permitAll())
                .requestCache(cache -> cache.disable())
                .exceptionHandling(errors -> errors.authenticationEntryPoint(
                        (request, response, error) -> response.setStatus(401)))
                .formLogin(login -> login
                        .loginProcessingUrl("/api/login")
                        .successHandler((request, response, authentication) -> response.setStatus(204))
                        .failureHandler((request, response, error) -> response.setStatus(401)))
                .logout(logout -> logout
                        .logoutUrl("/api/logout")
                        .logoutSuccessHandler((request, response, authentication) -> response.setStatus(204)))
                .build();
    }
}
