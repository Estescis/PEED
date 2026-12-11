package com.PEED.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import lombok.Data;

@Data
@Entity
@Table(name = "company")
public class Company {

    // ID (COMPANY)
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_company")
    private Long idcompany;

    // BUSINESS NAME (COMPANY)
    @Column(name = "business_name", length = 150, nullable = false)
    private String businessName;

    // NIT (COMPANY)
    @Column(length = 20, nullable = false, unique = true)
    private String nit;

    // FK DEPARTMENT (COMPANY)
    @ManyToOne
    @JoinColumn(
        name = "id_department",
        nullable = false,
        foreignKey = @ForeignKey(
            name = "FK_COMPANY_DEPARTMENT",
            foreignKeyDefinition = "FOREIGN KEY (id_department) REFERENCES department(id_department) ON UPDATE CASCADE ON DELETE RESTRICT"
        )
    )
    private Department department;

    // FK CITY (COMPANY)
    @ManyToOne
    @JoinColumn(
        name = "id_city",
        nullable = false,
        foreignKey = @ForeignKey(
            name = "FK_COMPANY_CITY",
            foreignKeyDefinition = "FOREIGN KEY (id_city) REFERENCES city(id_city) ON UPDATE CASCADE ON DELETE RESTRICT"
        )
    )
    private City city;

    // FK USER (ADMINISTRATOR)
    @OneToOne
    @JoinColumn(
        name = "id_user",
        nullable = false,
        unique = true,
        foreignKey = @ForeignKey(
            name = "FK_COMPANY_USER",
            foreignKeyDefinition = "FOREIGN KEY (id_user) REFERENCES users(id_user) ON UPDATE CASCADE ON DELETE RESTRICT"
        )
    )
    private User user;
}