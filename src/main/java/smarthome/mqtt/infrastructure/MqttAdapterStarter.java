package smarthome.mqtt.infrastructure;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.integration.mqtt.inbound.MqttPahoMessageDrivenChannelAdapter;
import org.springframework.stereotype.Component;

@Component
public class MqttAdapterStarter {
    private final MqttPahoMessageDrivenChannelAdapter sensorAdapter;
    private final MqttPahoMessageDrivenChannelAdapter actuatorAdapter;

    public MqttAdapterStarter(
            @Qualifier("sensorAdapter") MqttPahoMessageDrivenChannelAdapter sensorAdapter,
            @Qualifier("actuatorAdapter") MqttPahoMessageDrivenChannelAdapter actuatorAdapter) {
        this.sensorAdapter = sensorAdapter;
        this.actuatorAdapter = actuatorAdapter;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void startMqttAdapters() {

        System.out.println("Spring Boot is ready. Starting MQTT adapters...");

        sensorAdapter.start();
        actuatorAdapter.start();
    }
}