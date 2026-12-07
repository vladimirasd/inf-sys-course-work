package smarthome.shared.util;

import java.util.List;
import java.util.Optional;

public abstract class BaseService<T> {
    public abstract Optional<T> get(Long id, Long userId);
    public abstract List<T> list(Long userId);

    public abstract T create(T domain, Long userId);
    public abstract T update(T domain, Long userId);
    public abstract void delete(Long id, Long userId);
}
