package com.farmastock.defensa.shared.web;

import com.farmastock.defensa.shared.domain.ReglaNegocioException;
import com.farmastock.defensa.shared.web.dto.LoginRequest;
import com.farmastock.defensa.shared.web.dto.LoginResponse;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.web.bind.annotation.*;

/**
 * POST /api/auth/login con {"username","password"} devuelve un JWT de corta duración.
 * Cuentas de laboratorio configurables para edición y consulta.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final JwtEncoder encoder;
    private final Clock clock;
    private final String usuario;
    private final String contrasena;
    private final long minutos;
    private final String usuarioConsulta;
    private final String contrasenaConsulta;

    public AuthController(JwtEncoder encoder, Clock clock,
                          @Value("${farmastock.demo.user}") String usuario,
                          @Value("${farmastock.demo.password}") String contrasena,
                          @Value("${farmastock.jwt.minutos:60}") long minutos,
                          @Value("${farmastock.demo.consulta-user:consulta}") String usuarioConsulta,
                          @Value("${farmastock.demo.consulta-password:}") String contrasenaConsulta) {
        this.encoder = encoder;
        this.clock = clock;
        this.usuario = usuario;
        this.contrasena = contrasena;
        this.minutos = minutos;
        this.usuarioConsulta = usuarioConsulta;
        this.contrasenaConsulta = contrasenaConsulta;
        if (!contrasenaConsulta.isBlank() && usuario.equals(usuarioConsulta)) {
            throw new IllegalArgumentException("Las cuentas de edición y consulta deben tener usuarios distintos");
        }
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest login) {
        String nombre = login.username().trim();
        boolean editor = iguales(usuario, nombre) & iguales(contrasena, login.password());
        boolean lector = !contrasenaConsulta.isBlank()
            & iguales(usuarioConsulta, nombre) & iguales(contrasenaConsulta, login.password());
        if (!editor && !lector) throw new ReglaNegocioException(401, "Usuario o contraseña incorrectos");

        Instant ahora = clock.instant();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer("farmastock-defensa")
            .subject(nombre)
            .issuedAt(ahora)
            .expiresAt(ahora.plus(minutos, ChronoUnit.MINUTES))
            .claim("scope", editor ? "farmastock" : "farmastock:lectura")
            .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new LoginResponse(token, "Bearer", minutos * 60, editor ? "EDITOR" : "LECTOR");
    }

    private static boolean iguales(String esperado, String recibido) {
        return MessageDigest.isEqual(esperado.getBytes(StandardCharsets.UTF_8), recibido.getBytes(StandardCharsets.UTF_8));
    }
}
