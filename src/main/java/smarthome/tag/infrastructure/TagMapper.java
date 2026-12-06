package smarthome.tag.infrastructure;

import org.mapstruct.Mapper;
import smarthome.shared.util.BaseMapper;
import smarthome.tag.domain.Tag;

@Mapper(componentModel = "spring")
public abstract class TagMapper implements BaseMapper<Tag, TagJpaEntity> {
}
