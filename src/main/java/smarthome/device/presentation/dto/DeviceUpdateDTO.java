package smarthome.device.presentation.dto;

import java.util.List;
import smarthome.tag.domain.Tag;

public record DeviceUpdateDTO(Long id, String name, boolean storesLog, List<Tag> tags) {
}