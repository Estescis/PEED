package com.PEED.backend.repository;

// Importa la entidad User para trabajar en la BD
import com.PEED.backend.model.User;
import com.PEED.backend.model.enums.UserType;

// Importaciones de Spring Data JPA
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// Repositorio de usuarios
public interface UserRepository extends JpaRepository<User, Long> {

    // Buscar usuario por número de identificación
    Optional<User> findByIdentification(String identification);

    // Comprobar si una identificación ya está registrada
    boolean existsByIdentification(String identification);

    // Comprobar si una identificación pertenece a otro usuario
    boolean existsByIdentificationAndIduserNot(
        String identification,
        Long iduser
    );

    // Comprobar si un correo electrónico ya está registrado
    boolean existsByEmail(String email);

    // Consultar usuarios por tipo
    List<User> findByUserType(UserType userType);
}