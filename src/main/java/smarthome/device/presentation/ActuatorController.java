package smarthome.device.presentation;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import smarthome.device.application.ActuatorService;
import smarthome.device.presentation.dto.DeviceCreateDTO;
import smarthome.device.presentation.dto.DeviceDTO;
import smarthome.device.presentation.dto.DeviceUpdateDTO;
import smarthome.device.presentation.mapper.ActuatorDtoMapper;
import smarthome.device.domain.Actuator;
import smarthome.user.domain.User;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/actuators")
@RequiredArgsConstructor
public class ActuatorController {
    private final ActuatorService actuatorService;
    private final ActuatorDtoMapper mapper;

    @GetMapping("/")
    public List<Actuator> list(@RequestParam(required = false) Long houseId,
                               @AuthenticationPrincipal UserDetails currentUser) {
        if (houseId != null) {
            return actuatorService.listByHouseId(houseId);
        }

        User user = (User) currentUser;
        return actuatorService.list(user.getId());
    }

    @GetMapping("/{actuatorId}")
    public Actuator get(@PathVariable Long actuatorId, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;

        return actuatorService.get(actuatorId, user.getId()).orElse(null);
    }

    @PostMapping("/")
    public DeviceDTO create(@RequestBody DeviceCreateDTO dto, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        Actuator actuator = mapper.toDomain(dto);
        actuator.setOnline(false);

        return mapper.toDto(actuatorService.create(actuator, user.getId()));
    }

    @PutMapping("/{actuatorId}")
    public DeviceDTO update(@RequestBody DeviceUpdateDTO dto, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        Optional<Actuator> actuator = actuatorService.get(dto.id(), user.getId());
        actuator.ifPresent(value -> mapper.updateDomain(dto, value));

        return actuator.map(a -> actuatorService.update(a, user.getId()))
                .map(mapper::toDto)
                .orElse(null);
    }

    @DeleteMapping("/{actuatorId}")
    public void delete(@PathVariable Long actuatorId, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        actuatorService.delete(actuatorId, user.getId());
    }

    @PostMapping("/filter")
    public List<Actuator> filter(List<Long> tagIds, @RequestParam(required = false) Long houseId,
                                 @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        return actuatorService.filter(tagIds, houseId, user.getId());
    }

    @GetMapping("/{actuatorId}/tags")
    public void getTags(@PathVariable Long actuatorId, @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        actuatorService.getTags(actuatorId, user.getId());
    }

    @PutMapping("/{actuatorId}/tags/{tagId}")
    public void addTag(@PathVariable Long actuatorId, @PathVariable Long tagId) {
        actuatorService.addTag(actuatorId, tagId);
    }

    @DeleteMapping("/{actuatorId}/tags/{tagId}")
    public void deleteTag(Long actuatorId, Long tagId) {
        actuatorService.deleteTag(actuatorId, tagId);
    }
}
