package com.universite.master.config;

import com.universite.master.model.AppUser;
import com.universite.master.model.MasterProgram;
import com.universite.master.model.Role;
import com.universite.master.repository.MasterProgramRepository;
import com.universite.master.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDatabase(
            UserRepository userRepo,
            MasterProgramRepository masterRepo,
            PasswordEncoder encoder) {
        return args -> {
            if (userRepo.count() == 0) {
                String defaultPass = encoder.encode("Master2026!");

                AppUser cand = new AppUser();
                cand.setEmail("eya.rmedi@etudiant-fst.utm.tn");
                cand.setFullName("Eya Rmedi");
                cand.setPasswordHash(defaultPass);
                cand.setRole(Role.CANDIDAT);
                userRepo.save(cand);

                AppUser scol = new AppUser();
                scol.setEmail("scolarite@universite.tn");
                scol.setFullName("Sonia Ben Ali (Scolarité)");
                scol.setPasswordHash(defaultPass);
                scol.setRole(Role.SCOLARITE);
                userRepo.save(scol);

                AppUser comm = new AppUser();
                comm.setEmail("commission@universite.tn");
                comm.setFullName("Pr. Karim Mansouri (Jury)");
                comm.setPasswordHash(defaultPass);
                comm.setRole(Role.COMMISSION);
                userRepo.save(comm);

                AppUser admin = new AppUser();
                admin.setEmail("admin@universite.tn");
                admin.setFullName("Direction SI (Admin)");
                admin.setPasswordHash(defaultPass);
                admin.setRole(Role.ADMIN);
                userRepo.save(admin);
            }

            if (masterRepo.count() == 0) {
                MasterProgram m1 = new MasterProgram();
                m1.setCode("MR-IA-01");
                m1.setTitle("Master Recherche en Intelligence Artificielle & Science des Données");
                m1.setDepartment("Informatique");
                m1.setType("Recherche");
                m1.setCapacity(25);
                m1.setWaitingListLimit(10);
                m1.setPrerequisites("Licence en Informatique ou Mathématiques Appliquées");
                m1.setDeadline(LocalDate.of(2026, 7, 15));
                masterRepo.save(m1);

                MasterProgram m2 = new MasterProgram();
                m2.setCode("MP-GL-02");
                m2.setTitle("Master Professionnel en Génie Logiciel & Architectures Cloud");
                m2.setDepartment("Informatique");
                m2.setType("Professionnel");
                m2.setCapacity(30);
                m2.setWaitingListLimit(12);
                m2.setPrerequisites("Licence en Génie Logiciel ou Sciences de l'Informatique");
                m2.setDeadline(LocalDate.of(2026, 7, 15));
                masterRepo.save(m2);
            }
        };
    }
}
