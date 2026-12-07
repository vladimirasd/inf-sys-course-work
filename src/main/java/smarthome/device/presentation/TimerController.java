package smarthome.device.presentation;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import smarthome.device.application.TimerService;
import smarthome.device.domain.Timer;
import smarthome.device.presentation.dto.TimerCreateDTO;
import smarthome.device.presentation.dto.TimerDTO;
import smarthome.device.presentation.dto.TimerUpdateDTO;
import smarthome.device.presentation.mapper.TimerDtoMapper;
import smarthome.user.domain.User;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/timers")
@RequiredArgsConstructor
public class TimerController {
    private final TimerService timerService;
    private final TimerDtoMapper mapper;

    @GetMapping("/")
    public List<TimerDTO> list(@RequestParam(required = false) Long houseId,
                               @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        List<Timer> timers = houseId != null
                ? timerService.listByHouseId(houseId, user.getId())
                : timerService.list(user.getId());
        return timers.stream().map(mapper::toDto).toList();
    }

    @GetMapping("/{timerId}")
    public TimerDTO get(@PathVariable Long timerId,
                        @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        return timerService.get(timerId, user.getId()).map(mapper::toDto).orElse(null);
    }

    @PostMapping("/")
    public TimerDTO create(@Valid @RequestBody TimerCreateDTO dto,
                           @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        Timer timer = mapper.toDomain(dto);
        return mapper.toDto(timerService.create(timer, user.getId()));
    }

    @PutMapping("/{timerId}")
    public TimerDTO update(@Valid @RequestBody TimerUpdateDTO dto,
                           @PathVariable Long timerId,
                           @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        Optional<Timer> timer = timerService.get(timerId, user.getId());
        timer.ifPresent(value -> mapper.updateDomain(dto, value));
        return timer.map(t -> timerService.update(t, user.getId()))
                .map(mapper::toDto)
                .orElse(null);
    }

    @DeleteMapping("/{timerId}")
    public void delete(@PathVariable Long timerId,
                       @AuthenticationPrincipal UserDetails currentUser) {
        User user = (User) currentUser;
        timerService.delete(timerId, user.getId());
    }
}