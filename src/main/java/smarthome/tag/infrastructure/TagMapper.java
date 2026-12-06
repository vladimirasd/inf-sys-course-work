package smarthome.tag.infrastructure;

import org.mapstruct.Mapper;
import smarthome.tag.domain.Tag;
import smarthome.shared.util.BaseMapper;

@Mapper(componentModel = "spring")
public abstract class TagMapper implements BaseMapper<Tag, TagJpaEntity> {
}
