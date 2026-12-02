package com.universite.master.repository;

import com.universite.master.model.MasterProgram;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MasterProgramRepository extends JpaRepository<MasterProgram, String> {
    List<MasterProgram> findByOpenTrue();
}
