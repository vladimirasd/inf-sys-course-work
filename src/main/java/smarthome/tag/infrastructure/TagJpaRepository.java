package smarthome.tag.infrastructure;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TagJpaRepository extends JpaRepository<TagJpaEntity, Long> {
    List<TagJpaEntity> findAllByUserId(Long userId);
}
