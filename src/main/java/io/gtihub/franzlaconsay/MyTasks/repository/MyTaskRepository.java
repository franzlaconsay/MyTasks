package io.gtihub.franzlaconsay.MyTasks.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import io.gtihub.franzlaconsay.MyTasks.model.MyTask;

@Repository
public interface MyTaskRepository extends JpaRepository<MyTask, Long> {

	Optional<MyTask> findByIdAndOwnerId(Long id, String ownerId);
	
	List<MyTask> findAllByOwnerId(String ownerId);
}
