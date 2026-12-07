package smarthome.device.presentation.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;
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
public abstract class SensorDtoMapper implements BaseDtoMapper<Sensor, DeviceDTO,
        DeviceCreateDTO, DeviceUpdateDTO> {
}
