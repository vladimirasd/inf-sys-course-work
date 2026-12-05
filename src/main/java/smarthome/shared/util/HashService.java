package smarthome.shared.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class HashService {
    private final PasswordEncoder passwordEncoder;

    public HashService() {
        this.passwordEncoder = new BCryptPasswordEncoder(10);
    }


    public String hash(String rawPassword) {

        if (rawPassword == null || rawPassword.isBlank()) {
            throw new IllegalArgumentException("Пароль не может быть пустым");
        }

        return passwordEncoder.encode(rawPassword);
    }


    public boolean matches(String rawPassword, String encodedPassword) {

        if (rawPassword == null || encodedPassword == null || encodedPassword.isBlank()) {
            return false;
        }

        return passwordEncoder.matches(rawPassword, encodedPassword);
    }
}