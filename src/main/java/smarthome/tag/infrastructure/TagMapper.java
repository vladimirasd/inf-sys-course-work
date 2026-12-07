package smarthome.tag.infrastructure;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import smarthome.shared.util.BaseMapper;
import smarthome.tag.domain.Tag;
import smarthome.user.infrastructure.UserMapper;

@Mapper(componentModel = "spring", uses = { UserMapper.class })
public abstract class TagMapper implements BaseMapper<Tag, TagJpaEntity> {

    @Override
    @Mapping(target = "user", source = "userId")
    public abstract TagJpaEntity toJpaEntity(Tag tag);

    @Override
    @Mapping(target = "userId", source = "user.id")
    public abstract Tag toDomain(TagJpaEntity entity);
}