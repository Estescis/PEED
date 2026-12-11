package com.PEED.backend.dto;

import java.time.LocalDate;
import com.PEED.backend.model.City;
import lombok.Data;

@Data
public class UserRegistrationDTO {

    // =========================================
    // DATOS DEL USUARIO
    // =========================================

    private String names;
    private String lastnames;
    private String gender;
    private String typeIdentification;
    private String identification;
    private LocalDate birthdate;
    private City city;
    private String phone;
    private String email;
    private String password;
    private String userType;

    // =========================================
    // DATOS DE LA EMPRESA (ADMINISTRADOR)
    // =========================================

    private String business_name;
    private String nit;
    private Long dept_company;
    private Long id_company_city;
}