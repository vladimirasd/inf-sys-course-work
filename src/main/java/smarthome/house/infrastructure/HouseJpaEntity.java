package smarthome.house.infrastructure;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import smarthome.user.infrastructure.UserJpaEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "houses")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
@ToString
public class HouseJpaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private UserJpaEntity user;

    public boolean isOwnedBy(Long userId) {
        return user != null && user.getId().equals(userId);
    }
}