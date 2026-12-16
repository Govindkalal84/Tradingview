package com.tradingview.auth_user_service.security;

import com.tradingview.auth_user_service.model.AuthProvider;
import com.tradingview.auth_user_service.model.User;
import com.tradingview.auth_user_service.repository.UserRepository;
import com.tradingview.auth_user_service.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    @Value("${app.frontend-redirect-url}")
    private String frontendRedirectUrl;

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) throws IOException {

        OAuth2AuthenticationToken authToken = (OAuth2AuthenticationToken) authentication;
        OAuth2User oAuth2User = authToken.getPrincipal();
        AuthProvider provider = AuthProvider.valueOf(authToken.getAuthorizedClientRegistrationId().toUpperCase());
        Map<String, Object> attrs = oAuth2User.getAttributes();

        String providerId = extractProviderId(provider, attrs);
        String email = extractEmail(provider, attrs);
        String name = extractName(attrs);
        String avatar = extractAvatar(provider, attrs);

        User user = userRepository.findByEmail(email)
                .map(existing -> {
                    existing.setName(name);
                    existing.setAvatarUrl(avatar);
                    existing.setProvider(provider);
                    existing.setProviderId(providerId);
                    existing.setLastLoginAt(Instant.now());
                    return existing;
                })
                .orElseGet(() -> User.builder()
                        .email(email)
                        .name(name)
                        .avatarUrl(avatar)
                        .provider(provider)
                        .providerId(providerId)
                        .build());

        user = userRepository.save(user);
        String jwt = jwtService.generateToken(user);

        String targetUrl = UriComponentsBuilder.fromUriString(frontendRedirectUrl)
                .queryParam("token", jwt)
                .build()
                .toUriString();

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }

    private String extractProviderId(AuthProvider provider, Map<String, Object> attrs) {
        return provider == AuthProvider.GITHUB
                ? String.valueOf(attrs.get("id"))
                : String.valueOf(attrs.get("sub"));
    }

    private String extractEmail(AuthProvider provider, Map<String, Object> attrs) {
        Object email = attrs.get("email");
        if (email != null && !email.toString().isBlank()) {
            return email.toString();
        }
        // Fallback if GitHub user keeps email private
        Object login = attrs.get("login");
        return (login != null ? login.toString() : "user") + "@" + provider.name().toLowerCase() + ".local";
    }

    private String extractName(Map<String, Object> attrs) {
        Object name = attrs.get("name");
        if (name != null && !name.toString().isBlank()) return name.toString();
        Object login = attrs.get("login");
        return login != null ? login.toString() : "TradingView User";
    }

    private String extractAvatar(AuthProvider provider, Map<String, Object> attrs) {
        Object url = provider == AuthProvider.GITHUB ? attrs.get("avatar_url") : attrs.get("picture");
        return url != null ? url.toString() : null;
    }
}