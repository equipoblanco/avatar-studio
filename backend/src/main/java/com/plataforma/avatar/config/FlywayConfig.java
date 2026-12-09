package com.plataforma.avatar.config;

import org.springframework.boot.autoconfigure.flyway.FlywayMigrationStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Estrategia de migracion Flyway para desarrollo local.
 * Ejecuta repair() antes de migrate() para realinear los checksums del
 * historial cuando un script ya aplicado fue editado (evita el error
 * "Migration checksum mismatch") sin perder los datos existentes.
 */
@Configuration
public class FlywayConfig {

    @Bean
    public FlywayMigrationStrategy repairThenMigrate() {
        return flyway -> {
            flyway.repair();
            flyway.migrate();
        };
    }
}
