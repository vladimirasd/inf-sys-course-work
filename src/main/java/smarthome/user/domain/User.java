package smarthome.user.domain;

import lombok.*;


@Getter @Setter
@NoArgsConstructor
@ToString(exclude = {})
public class User{

    private String name;

    private String email;

    private String phone;

    private String password;
}