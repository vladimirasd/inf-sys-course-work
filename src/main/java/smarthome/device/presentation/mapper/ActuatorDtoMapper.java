package smarthome.device.presentation.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;
import smarthome.device.domain.Actuator;
import smarthome.device.domain.Sensor;
import smarthome.device.presentation.dto.DeviceCreateDTO;
import smarthome.device.presentation.dto.DeviceDTO;
import smarthome.device.presentation.dto.DeviceUpdateDTO;
import smarthome.shared.util.BaseDtoMapper;

@Mapper(
        componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
        unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public abstract class ActuatorDtoMapper implements BaseDtoMapper<Actuator, DeviceDTO,
        DeviceCreateDTO, DeviceUpdateDTO> {

    @Override
    public abstract Actuator toDomain(DeviceCreateDTO dto);

    @Override
    @Mapping(target = "tags", source = "tags")
    public abstract DeviceDTO toDto(Actuator actuator);

    @Override
    @Mapping(target = "tags", source = "tags")
    public abstract void updateDomain(DeviceUpdateDTO dto, @MappingTarget Actuator actuator);

}
