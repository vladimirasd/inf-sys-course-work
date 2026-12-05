package smarthome.shared.util;

import org.springframework.data.jpa.repository.JpaRepository;

public abstract class BaseRepository<T, TEntity, TJpaRepo extends JpaRepository<TEntity, Long>> {
    public abstract T findById(Long id);

    public abstract T create(T domain);
    public abstract T update(T domain);
    public abstract void deleteById(Long id);
}
