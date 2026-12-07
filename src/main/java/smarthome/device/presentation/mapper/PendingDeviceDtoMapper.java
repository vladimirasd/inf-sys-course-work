package smarthome.device.presentation.mapper;

import org.mapstruct.Mapper;
import smarthome.device.application.PendingDevice;
import smarthome.device.presentation.dto.PendingDeviceDTO;

@Mapper(componentModel = "spring")
public abstract class PendingDeviceDtoMapper {
    public abstract PendingDeviceDTO toDto(PendingDevice device);
}
