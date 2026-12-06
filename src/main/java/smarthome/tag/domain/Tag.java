package smarthome.tag.domain;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import smarthome.user.infrastructure.UserJpaEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class Tag{

    private Long id;

    private String tagClass;

    private String name;

    private String descr;

    private Long userId;
}