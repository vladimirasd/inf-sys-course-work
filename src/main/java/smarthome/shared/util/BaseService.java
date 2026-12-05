package smarthome.shared.util;

import java.util.List;
import java.util.Optional;

public abstract class BaseService<T> {
    public abstract Optional<T> get(Long id, Long userId);
    public abstract List<T> list(Long userId);

    public abstract T create(T domain);
    public abstract T update(T domain);
    public abstract void delete(Long id, Long userId);
}
