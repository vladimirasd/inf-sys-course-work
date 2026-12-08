package smarthome.device.infrastructure;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface TimerJpaRepository extends JpaRepository<TimerJpaEntity, Long> {
    Optional<TimerJpaEntity> findByResetActuator_Id(Long resetActuatorId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE TimerJpaEntity t SET t.secondsPassed = t.secondsPassed + :incSize")
    void incrementSecondsPassed(@Param("incSize") Long incSize);

    @Query("SELECT t FROM TimerJpaEntity t WHERE t.secondsPassed >= t.deadline")
    List<TimerJpaEntity> findTimersReachedDeadline();

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE TimerJpaEntity t SET t.deadline = t.secondsPassed + t.updateInterval " +
            "WHERE t.secondsPassed >= t.deadline")
    void updateDeadline();

    @Query("SELECT t FROM TimerJpaEntity t WHERE t.sensor.id IN :sensorIds")
    List<TimerJpaEntity> findAllBySensorIds(@Param("sensorIds") Collection<Long> sensorIds);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE TimerJpaEntity t SET t.secondsPassed = 0, t.deadline = t.updateInterval " +
            "WHERE t.sensor.id = :timerId")
    void resetTimer(@Param("timerId") Long timerId);
}