package com.ioc.internship.security.jwt;

import com.ioc.internship.common.text.TextBundle;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import com.ioc.internship.security.CustomUserDetails;

import java.security.Key;
import java.util.Date;

@Component
public class JwtUtils {

    @Value("${app.jwtSecret}")
    private String jwtSecret;

    @Value("${app.jwtExpirationMs:86400000}")
    private int jwtExpirationMs; // Default 24 hours

    private Key key() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }

    public String generateJwtToken(Authentication authentication) {
        CustomUserDetails userPrincipal = (CustomUserDetails) authentication.getPrincipal();

        return Jwts.builder()
                .setSubject((userPrincipal.getUsername()))
                .setIssuedAt(new Date())
                .setExpiration(new Date((new Date()).getTime() + jwtExpirationMs))
                .signWith(key(), SignatureAlgorithm.HS256)
                .compact();
    }
    
    public String generateJwtTokenFromUsername(String email) {
        return Jwts.builder()
                .setSubject(email)
                .setIssuedAt(new Date())
                .setExpiration(new Date((new Date()).getTime() + jwtExpirationMs))
                .signWith(key(), SignatureAlgorithm.HS256)
                .compact();
    }

    public String getUserNameFromJwtToken(String token) {
        return Jwts.parserBuilder().setSigningKey(key()).build()
                   .parseClaimsJws(token).getBody().getSubject();
    }

    public boolean validateJwtToken(String authToken) {
        try {
            Jwts.parserBuilder().setSigningKey(key()).build().parseClaimsJws(authToken);
            return true;
        } catch (MalformedJwtException e) {
            System.err.println(TextBundle.getText("err.jwt.invalid") + e.getMessage());
        } catch (ExpiredJwtException e) {
            System.err.println(TextBundle.getText("err.jwt.expired") + e.getMessage());
        } catch (UnsupportedJwtException e) {
            System.err.println(TextBundle.getText("err.jwt.unsupported") + e.getMessage());
        } catch (IllegalArgumentException e) {
            System.err.println(TextBundle.getText("err.jwt.claims.empty") + e.getMessage());
        } catch (io.jsonwebtoken.security.SignatureException e) {
            System.err.println(TextBundle.getText("err.jwt.sig.invalid") + e.getMessage());
        }

        return false;
    }
}
