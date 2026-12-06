package smarthome.house.domain;

import lombok.Getter;

@Getter
public class House {
    private final Long id;
    private final String name;
    private final Long userId;

    public House(Long id, String name, Long userId) {
        this.id = id;
        this.name = name;
        this.userId = userId;
    }

    public boolean isOwnedBy(Long userId) {
        return this.userId.equals(userId);
    }
}
