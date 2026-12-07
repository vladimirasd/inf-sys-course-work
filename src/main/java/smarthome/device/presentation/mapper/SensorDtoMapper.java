package smarthome.device.presentation.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;
import smarthome.device.domain.Sensor;
import smarthome.device.presentation.dto.DeviceCreateDTO;
import smarthome.device.presentation.dto.DeviceDTO;
import smarthome.device.presentation.dto.DeviceUpdateDTO;
import smarthome.shared.util.BaseDtoMapper;
import org.mapstruct.MappingTarget;
@Mapper(
    componentModel = "spring",
    nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE,
    unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public abstract class SensorDtoMapper implements BaseDtoMapper<Sensor, DeviceDTO, DeviceCreateDTO, DeviceUpdateDTO> {

    @Override
    public abstract Sensor toDomain(DeviceCreateDTO dto);

    @Override
    @Mapping(target = "tags", source = "tags")
    public abstract void updateDomain(DeviceUpdateDTO dto, @MappingTarget Sensor sensor);

    @Override
    @Mapping(target = "tags", source = "tags")
    public abstract DeviceDTO toDto(Sensor sensor);
}