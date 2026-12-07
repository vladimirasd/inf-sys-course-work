package smarthome.house.presentation;


import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import smarthome.user.domain.User;
import smarthome.house.domain.*;
import smarthome.house.application.*;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

@RestController
@RequestMapping("/api/house")
public class HouseController {

    private final HouseService houseService;

    public HouseController(HouseService houseService) {
        this.houseService = houseService;
    }

    @PostMapping("/create")
    public House create(@RequestBody House house, @AuthenticationPrincipal User user) {
        House toCreate = new House(null, house.getName(), user.getId());
        return houseService.create(toCreate, user.getId());
    }

    @GetMapping
    public List<House> list(@AuthenticationPrincipal User user) {
        return houseService.list(user.getId());
    }
}