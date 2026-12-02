# Backend Spring Boot 3 — Plateforme d'Inscription en Master

Ce dossier contient le backend Java / Spring Boot 3 complet correspondant au frontend React :

- **Architecture** : Spring Web, Spring Data JPA (H2 en développement / PostgreSQL en production), Spring Security + JWT (RBAC : `CANDIDAT`, `SCOLARITE`, `COMMISSION`, `ADMIN`).
- **Endpoints REST** :
  - `POST /api/auth/register` & `POST /api/auth/login`
  - `GET /api/masters` & `POST /api/masters`
  - `POST /api/commission/rank/{masterId}` & `POST /api/commission/deliberate/{masterId}`
- **Exécution locale (JDK 17+ & Maven 3.9+)** :
  ```bash
  cd backend-springboot
  mvn spring-boot:run
  ```
  L'API démarre sur `http://localhost:8080`.
