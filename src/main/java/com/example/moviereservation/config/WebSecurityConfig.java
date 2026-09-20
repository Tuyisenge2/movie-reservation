package com.example.moviereservation.config;

import com.example.moviereservation.security.JwtRoleInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebSecurityConfig implements WebMvcConfigurer {

    private final JwtRoleInterceptor jwtRoleInterceptor;

    public WebSecurityConfig(JwtRoleInterceptor jwtRoleInterceptor) {
        this.jwtRoleInterceptor = jwtRoleInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(jwtRoleInterceptor);
    }
}

