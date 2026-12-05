package smarthome.house.domain;

public class House {
    private final Long id;
    private final String name;
    private final Long userId;

    public House(Long id, String name, Long userId) {
        this.id = id;
        this.name = name;
        this.userId = userId;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Long getUserId() {
        return userId;
    }
}
