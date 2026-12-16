package org.gms.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // 前端使用 history 路由模式，刷新页面时由服务端回退到 index.html，避免 404
        registry.addViewController("/login").setViewName("forward:/index.html");
        registry.addViewController("/dashboard/**").setViewName("forward:/index.html");
        registry.addViewController("/account/list").setViewName("forward:/index.html");
        registry.addViewController("/account/player").setViewName("forward:/index.html");
        registry.addViewController("/game/**").setViewName("forward:/index.html");
        registry.addViewController("/redirect/**").setViewName("forward:/index.html");
    }
}