package smarthome.house.infrastructure;

import smarthome.user.infrastructure.UserJpaEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "houses")
@Getter @Setter
@NoArgsConstructor
@EqualsAndHashCode(of = "id")
public class HouseJpaEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserJpaEntity user;

    public boolean isOwnedBy(Long userId) {
        return user != null && user.getId().equals(userId);
    }
}