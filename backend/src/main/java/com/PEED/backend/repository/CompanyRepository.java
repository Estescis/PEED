package com.PEED.backend.repository;

import com.PEED.backend.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CompanyRepository extends JpaRepository<Company, Long> {

    // Verificar si el NIT ya está registrado
    boolean existsByNit(String nit);

    // Consultar empresa por administrador
    Optional<Company> findByUserIduser(Long iduser);
}