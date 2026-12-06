package smarthome.mqtt.infrastructure;

import lombok.RequiredArgsConstructor;
import org.eclipse.paho.client.mqttv3.MqttConnectOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.integration.annotation.ServiceActivator;
import org.springframework.integration.channel.DirectChannel;
import org.springframework.integration.mqtt.core.DefaultMqttPahoClientFactory;
import org.springframework.integration.mqtt.core.MqttPahoClientFactory;
import org.springframework.integration.mqtt.inbound.MqttPahoMessageDrivenChannelAdapter;
import org.springframework.integration.mqtt.outbound.MqttPahoMessageHandler;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageHandler;
import smarthome.security.JWTService;

@Configuration
@RequiredArgsConstructor
public class MqttConfig {
    private static final String CLIENT_ID  = "smart-home-backend";
    private static final int    QOS        = 1;

    private final JWTService jwtService;

    @Value("${smarthome.mqtt.broker-url}")
    private String brokerUrl;

    @Bean
    public MqttPahoClientFactory mqttClientFactory() {
        String token = jwtService.generateBackendToken();

        var factory = new DefaultMqttPahoClientFactory();
        var opts = new MqttConnectOptions();
        opts.setServerURIs(new String[]{brokerUrl});
        opts.setUserName(token);
        opts.setPassword("unused".toCharArray());
        opts.setMqttVersion(MqttConnectOptions.MQTT_VERSION_3_1_1);
        opts.setCleanSession(false);
        opts.setAutomaticReconnect(true);
        factory.setConnectionOptions(opts);

        return factory;
    }

    @Bean MessageChannel sensorChannel()   { return new DirectChannel(); }
    @Bean MessageChannel actuatorChannel() { return new DirectChannel(); }
    @Bean MessageChannel mqttOutbound()    { return new DirectChannel(); }

    @Bean
    public MqttPahoMessageDrivenChannelAdapter sensorAdapter(MqttPahoClientFactory f) {
        var a = new MqttPahoMessageDrivenChannelAdapter(
                CLIENT_ID + "-in-sensors", f, "+/+/sensors/+/+");
        a.setQos(QOS);
        a.setOutputChannel(sensorChannel());

        a.setAutoStartup(false);

        return a;
    }

    @Bean
    public MqttPahoMessageDrivenChannelAdapter actuatorAdapter(MqttPahoClientFactory f) {
        var a = new MqttPahoMessageDrivenChannelAdapter(
                CLIENT_ID + "-in-actuators", f, "+/+/actuators/+/+");
        a.setQos(QOS);
        a.setOutputChannel(actuatorChannel());
        a.setAutoStartup(false);

        return a;
    }

    @Bean
    @ServiceActivator(inputChannel = "mqttOutbound")
    public MessageHandler mqttOutboundHandler(MqttPahoClientFactory f) {
        var h = new MqttPahoMessageHandler(CLIENT_ID + "-out", f);
        h.setAsync(true);
        h.setDefaultQos(QOS);

        return h;
    }
}