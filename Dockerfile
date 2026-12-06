FROM gradle:9.0-jdk17-alpine AS builder

WORKDIR /build

COPY build.gradle settings.gradle gradle.properties ./
COPY gradle ./gradle

RUN gradle dependencies --no-daemon

RUN apk add --no-cache nodejs npm

COPY src ./src
RUN gradle bootJar --no-daemon

FROM eclipse-temurin:17-jre-alpine

RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

WORKDIR /app

COPY --from=builder /build/build/libs/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]