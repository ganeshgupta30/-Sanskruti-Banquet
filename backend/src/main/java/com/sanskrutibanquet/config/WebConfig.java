package com.sanskrutibanquet.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Serves the static frontend (index.html, admin.html, css/, js/, images/) from the
 * repository root when the backend is launched from either the repo root or backend/.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String staticLocation = resolveFrontendLocation();
        if (staticLocation != null) {
            registry.addResourceHandler("/**")
                    .addResourceLocations(staticLocation);
        }
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/").setViewName("forward:/index.html");
    }

    private String resolveFrontendLocation() {
        Path parentIndex = Path.of("..", "index.html");
        if (Files.exists(parentIndex)) {
            return Path.of("..").toAbsolutePath().normalize().toUri().toString();
        }
        Path currentIndex = Path.of("index.html");
        if (Files.exists(currentIndex)) {
            return Path.of(".").toAbsolutePath().normalize().toUri().toString();
        }
        return null;
    }
}
