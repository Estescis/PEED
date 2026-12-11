package com.PEED.backend.service;

import com.PEED.backend.model.User;
import com.PEED.backend.repository.UserRepository;
import com.PEED.backend.model.enums.UserType;
import com.PEED.backend.dto.UserResponseDTO;

import java.util.List;
import java.util.Optional;

import com.PEED.backend.dto.UserRegistrationDTO;
import com.PEED.backend.model.Company;
import com.PEED.backend.model.City;
import com.PEED.backend.model.Department;

import com.PEED.backend.repository.CompanyRepository;
import com.PEED.backend.repository.CityRepository;
import com.PEED.backend.repository.DepartmentRepository;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

// Indica que esta clase es un servicio de Spring
@Service

// Asegura que si algo falla, no se guarden datos incompletos
@Transactional
public class UserServiceImpl implements UserService {

    // Repositorio inyectado por constructor
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final CityRepository cityRepository;
    private final DepartmentRepository departmentRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    // Constructor de inyección de dependencias
    UserServiceImpl(
        UserRepository userRepository,
        CompanyRepository companyRepository,
        CityRepository cityRepository,
        DepartmentRepository departmentRepository,
        BCryptPasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.cityRepository = cityRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // =========================
    // VALIDAR IDENTIFICACIÓN
    // =========================
    private void validarIdentificacion(String identification) {

        if (identification == null ||
            !identification.matches("[0-9]{1,20}")) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "La identificación debe contener únicamente números y tener entre 1 y 20 dígitos."
            );
        }
    }

    // =========================
    // CREATE: Guardar User
    // =========================
    @Override
    public User newUser(UserRegistrationDTO datos) {

        // =========================================
        // VALIDAR DATOS DEL USUARIO
        // =========================================

        if (datos.getIdentification() == null ||
            datos.getIdentification().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "La identificación es obligatoria."
            );
        }

        validarIdentificacion(datos.getIdentification());

        if (userRepository.existsByIdentification(
                datos.getIdentification())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "El número de identificación ya se encuentra registrado."
            );
        }

        if (datos.getPassword() == null ||
            datos.getPassword().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "La contraseña es obligatoria."
            );
        }

        // =========================================
        // RECUPERAR CIUDAD DE RESIDENCIA
        // =========================================

        if (datos.getCity() == null ||
            datos.getCity().getIdcity() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "La ciudad de residencia es obligatoria."
            );
        }

        City ciudadResidencia = cityRepository.findById(
            datos.getCity().getIdcity()
        ).orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "La ciudad de residencia no existe."
        ));

        // =========================================
        // CONSTRUIR USUARIO
        // =========================================

        User nuevoUsuario = new User();

        try {
            nuevoUsuario.setGender(
                com.PEED.backend.model.enums.Gender.valueOf(
                    datos.getGender()
                )
            );

            nuevoUsuario.setTypeIdentification(
                com.PEED.backend.model.enums.TypeIdentification.valueOf(
                    datos.getTypeIdentification()
                )
            );

            nuevoUsuario.setUserType(
                UserType.valueOf(datos.getUserType())
            );

        } catch (IllegalArgumentException | NullPointerException error) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Los datos de género, identificación o tipo de usuario no son válidos."
            );
        }

        nuevoUsuario.setNames(datos.getNames());
        nuevoUsuario.setLastnames(datos.getLastnames());
        nuevoUsuario.setIdentification(datos.getIdentification());
        nuevoUsuario.setBirthdate(datos.getBirthdate());
        nuevoUsuario.setPhone(datos.getPhone());
        nuevoUsuario.setEmail(datos.getEmail());
        nuevoUsuario.setPassword(
            passwordEncoder.encode(datos.getPassword())
        );
        nuevoUsuario.setCity(ciudadResidencia);
        nuevoUsuario.setStatus(true);

        // =========================================
        // GUARDAR USUARIO
        // =========================================

        User usuarioGuardado = userRepository.save(nuevoUsuario);

        // =========================================
        // SI ES ADMINISTRADOR, GUARDAR EMPRESA
        // =========================================

        if (usuarioGuardado.getUserType() == UserType.Administrador) {

            if (datos.getBusiness_name() == null ||
                datos.getBusiness_name().isBlank() ||
                datos.getNit() == null ||
                datos.getNit().isBlank() ||
                datos.getDept_company() == null ||
                datos.getId_company_city() == null) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Todos los datos de la empresa son obligatorios."
                );
            }

            String nit = datos.getNit().trim();

            if (companyRepository.existsByNit(nit)) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El NIT ya se encuentra registrado."
                );
            }

            Department departamentoEmpresa =
                departmentRepository.findById(datos.getDept_company())
                    .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "El departamento de la empresa no existe."
                    ));

            City ciudadEmpresa =
                cityRepository.findById(datos.getId_company_city())
                    .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "La ciudad de la empresa no existe."
                    ));

            // Verificar que la ciudad pertenezca al departamento elegido
            if (ciudadEmpresa.getDepartment() == null ||
                !ciudadEmpresa.getDepartment().getIddepartment()
                    .equals(departamentoEmpresa.getIddepartment())) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La ciudad seleccionada no pertenece al departamento indicado."
                );
            }

            Company nuevaEmpresa = new Company();

            nuevaEmpresa.setBusinessName(
                datos.getBusiness_name().trim()
            );
            nuevaEmpresa.setNit(nit);
            nuevaEmpresa.setDepartment(departamentoEmpresa);
            nuevaEmpresa.setCity(ciudadEmpresa);
            nuevaEmpresa.setUser(usuarioGuardado);

            companyRepository.save(nuevaEmpresa);
        }

        return usuarioGuardado;
    }

    // =========================
    // READ: Consultar todos
    // =========================
    @Override
    public List<User> getAll() {
        return userRepository.findAll();
    }

    // =========================
    // CONSULTAR CANDIDATOS
    // =========================
    @Override
    public List<User> getCandidates() {

        return userRepository.findByUserType(
            UserType.Candidato
        );
    }

    // =========================
    // UPDATE: Modificar User
    // =========================
    @Override
    public User modifyUser(User user) {

        // Buscar usuario por ID
        Optional<User> userEncontrado =
            userRepository.findById(user.getIduser());

        if (userEncontrado.isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "El usuario que intenta modificar no existe."
            );
        }

        User userActual = userEncontrado.get();

        // Validar identificación
        validarIdentificacion(user.getIdentification());

        // Comprobar que otro usuario no tenga esa identificación
        if (userRepository.existsByIdentificationAndIduserNot(
                user.getIdentification(),
                user.getIduser())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "El número de identificación ya se encuentra registrado por otro usuario."
            );
        }

        // Actualizar datos personales
        userActual.setNames(user.getNames());
        userActual.setLastnames(user.getLastnames());
        userActual.setTypeIdentification(user.getTypeIdentification());
        userActual.setIdentification(user.getIdentification());
        userActual.setEmail(user.getEmail());
        userActual.setUserType(user.getUserType());
        userActual.setGender(user.getGender());
        userActual.setPhone(user.getPhone());
        userActual.setBirthdate(user.getBirthdate());
        userActual.setStatus(user.getStatus());
        userActual.setCity(user.getCity());

        // Actualizar contraseña únicamente si se envía una nueva
        if (user.getPassword() != null &&
            !user.getPassword().isBlank()) {

            userActual.setPassword(
                passwordEncoder.encode(user.getPassword())
            );
        }

        // Guardar cambios
        return userRepository.save(userActual);
    }

    // =========================
    // DELETE: Eliminar User
    // =========================
    @Override
    public boolean deleteUser(Long iduser) {

        Optional<User> userEncontrado =
            userRepository.findById(iduser);

        if (userEncontrado.isPresent()) {

            userRepository.delete(userEncontrado.get());
            return true;
        }

        return false;
    }

    // =========================
    // LOGIN: Autenticar usuario
    // =========================
    @Override
    public UserResponseDTO login(
        String identification,
        String password
    ) {

        // Validar formato de identificación
        validarIdentificacion(identification);

        // Comprobar que se haya ingresado una contraseña
        if (password == null || password.isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "La contraseña es obligatoria."
            );
        }

        // Buscar usuario por identificación
        Optional<User> usuarioEncontrado =
            userRepository.findByIdentification(identification);

        if (usuarioEncontrado.isPresent()) {

            User usuario = usuarioEncontrado.get();

            // Comparar contraseña ingresada con la contraseña cifrada
            if (passwordEncoder.matches(
                    password,
                    usuario.getPassword()
            )) {

                return new UserResponseDTO(usuario);
            }
        }

        // Usuario inexistente o contraseña incorrecta
        throw new ResponseStatusException(
            HttpStatus.UNAUTHORIZED,
            "Identificación o contraseña incorrectas"
        );
    }

    // =========================
    // CONSULTAR IDENTIFICACIÓN EXISTENTE
    // =========================
    @Override
    public boolean existsByIdentification(String identification) {

        // Validar formato de identificación
        validarIdentificacion(identification);

        // Consultar si ya existe en la base de datos
        return userRepository.existsByIdentification(identification);
    }

    // =====================================================
    // CONSULTAR SI EL CORREO ELECTRÓNICO YA EXISTE
    // =====================================================
    @Override
    public boolean existsByEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El correo electrónico es obligatorio."
            );
        }

        return userRepository.existsByEmail(email.trim());
    }
}