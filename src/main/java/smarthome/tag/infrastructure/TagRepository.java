package smarthome.tag.infrastructure;

import org.springframework.stereotype.Component;
import smarthome.shared.util.BaseRepository;
import smarthome.tag.domain.Tag;
import java.util.List;
@Component
public class TagRepository extends BaseRepository<Tag, TagJpaEntity, TagMapper, TagJpaRepository> {

    public TagRepository(TagMapper mapper, TagJpaRepository tagJpaRepository) {
        super(mapper, tagJpaRepository);
    }

    public List<Tag> findAllByUserId(Long userId) {
        return jpaRepo.findAll().stream()
                .map(mapper::toDomain)
                .filter(tag -> tag.getUserId().equals(userId))
                .toList();
    }

    public void delete(Tag tag) {
        jpaRepo.delete(mapper.toJpaEntity(tag));
    }

    public List<Tag> findAllByIds(List<Long> ids) {
    return jpaRepo.findAllById(ids).stream()
            .map(mapper::toDomain)
            .toList();
    }


}
