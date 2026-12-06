package smarthome.tag.domain;

import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor
@Getter
public class Tag {
    private final Long id;
    private final String tagClass;
    private final String name;
    private final String descr;
    private final Long userId;
}
