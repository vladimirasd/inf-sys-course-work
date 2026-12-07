package smarthome.device.presentation;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import smarthome.device.application.PairingResult;
import smarthome.device.application.PairingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import smarthome.device.presentation.dto.PairingRequest;
import smarthome.device.presentation.dto.PairingResponse;
import smarthome.device.presentation.dto.PendingDeviceDTO;
import smarthome.device.presentation.mapper.PendingDeviceDtoMapper;

import java.util.List;

@RestController
@RequestMapping("/api/pairing")
@RequiredArgsConstructor
public class PairingController {
    private final PairingService pairingService;
    private final PendingDeviceDtoMapper dtoMapper;

    @GetMapping("/")
    public List<PendingDeviceDTO> list(@AuthenticationPrincipal UserDetails currentUser) {
        return pairingService.list(currentUser.getUsername())
                .stream()
                .map(dtoMapper::toDto)
                .toList();
    }

    @PostMapping("/request")
    public PairingResponse request(@RequestBody PairingRequest body) {
        String id = pairingService.request(body.username(), body.deviceType(),
                body.deviceName(), body.deviceTopic());
        return new PairingResponse(id);
    }

    @GetMapping("/{pairingId}/wait")
    public PairingResult wait(@PathVariable String pairingId,
                              @RequestParam(defaultValue = "10") long timeout) throws Exception {
        return pairingService.wait(pairingId, Math.min(Math.max(timeout, 1), 120));
    }

    @PostMapping("/{pairingId}/accept/{houseId}")
    public void accept(@PathVariable String pairingId, @PathVariable Long houseId,
                       @AuthenticationPrincipal UserDetails currentUser) {
        pairingService.accept(pairingId, currentUser.getUsername(), houseId);
    }

    @PostMapping("/{pairingId}/decline")
    public void decline(@PathVariable String pairingId, @AuthenticationPrincipal UserDetails currentUser) {
        pairingService.decline(pairingId, currentUser.getUsername());
    }
}