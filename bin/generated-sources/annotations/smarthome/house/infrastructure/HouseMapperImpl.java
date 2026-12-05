package smarthome.house.infrastructure;

import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;
import smarthome.house.domain.House;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-12-05T19:38:11+0300",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.46.200.v20261008-1115, environment: Java 25.0.4.1 (Eclipse Adoptium)"
)
@Component
public class HouseMapperImpl extends HouseMapper {

    @Override
    public HouseJpaEntity toJpaEntity(House domain) {
        if ( domain == null ) {
            return null;
        }

        HouseJpaEntity houseJpaEntity = new HouseJpaEntity();

        houseJpaEntity.setId( domain.getId() );
        houseJpaEntity.setName( domain.getName() );

        return houseJpaEntity;
    }

    @Override
    public House toDomain(HouseJpaEntity entity) {
        if ( entity == null ) {
            return null;
        }

        Long id = null;
        String name = null;

        id = entity.getId();
        name = entity.getName();

        Long userId = null;

        House house = new House( id, name, userId );

        return house;
    }
}
