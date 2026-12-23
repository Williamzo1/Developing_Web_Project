package vn.vcraft.backend.controller;

import java.io.IOException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Đặt header cả ở response lỗi, tránh cache private/negative response và rò token qua Referer. */
@Component
public class MediaResponseHeaders extends OncePerRequestFilter {
    @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain)
            throws ServletException,IOException {
        String path=request.getRequestURI().substring(request.getContextPath().length());
        if(path.startsWith("/media/") || path.startsWith("/api/media/") || path.startsWith("/api/batches/") || path.startsWith("/api/artisan/batches") || path.startsWith("/api/admin/batches") || path.startsWith("/api/buyer/quote-requests") || path.startsWith("/api/artisan/quote-requests") || path.startsWith("/api/artisan/quotes") || path.startsWith("/api/admin/news") || path.startsWith("/api/news") || path.equals("/api/home")) {
            response.setHeader("Cache-Control","private, no-store");
            response.setHeader("Pragma","no-cache");
            response.setHeader("Referrer-Policy","no-referrer");
            response.setHeader("X-Content-Type-Options","nosniff");
        }
        chain.doFilter(request,response);
    }
}
