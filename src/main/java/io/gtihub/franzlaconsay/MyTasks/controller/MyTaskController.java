package io.gtihub.franzlaconsay.MyTasks.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.gtihub.franzlaconsay.MyTasks.model.MyTask;
import io.gtihub.franzlaconsay.MyTasks.repository.MyTaskRepository;

@RestController
@RequestMapping("/api/mytasks")
public class MyTaskController {

	private final MyTaskRepository myTaskRepository;
	
	public MyTaskController(MyTaskRepository myTaskRepository) {
		this.myTaskRepository = myTaskRepository;
	}
	
	@GetMapping
	public List<MyTask> getAllMyTasks(@RequestParam String ownerId) {
		List<MyTask> myTasks =  myTaskRepository.findAllByOwnerId(ownerId);
		return myTasks.isEmpty() ? createDefaultMyTasks(ownerId) : myTasks;
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<MyTask> getMyTaskById(@PathVariable Long id, @RequestParam String ownerId) {
		return myTaskRepository.findByIdAndOwnerId(id, ownerId)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}
	
	@PostMapping
	public MyTask createMyTask(@RequestBody MyTask myTask) {
		return myTaskRepository.save(myTask);
	}
	
	@PutMapping("/{id}")
	public ResponseEntity<MyTask> updateMyTask(@PathVariable Long id, @RequestParam String ownerId, @RequestBody MyTask updatedMyTask) {
		return myTaskRepository.findByIdAndOwnerId(id, ownerId)
				.map(myTask -> {
					myTask.setTitle(updatedMyTask.getTitle());
					myTask.setCompleted(updatedMyTask.isCompleted());
					myTaskRepository.save(myTask);
					return ResponseEntity.ok(myTask);
				}).orElse(ResponseEntity.notFound().build());
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteMyTask(@PathVariable Long id, @RequestParam String ownerId) {
		return myTaskRepository.findByIdAndOwnerId(id, ownerId)
				.map(myTask -> {
					myTaskRepository.delete(myTask);
					return ResponseEntity.noContent().<Void>build();
				}).orElse(ResponseEntity.notFound().build());
	}
	
	private List<MyTask> createDefaultMyTasks(String ownerId) {
		return myTaskRepository.saveAll(List.of(
				new MyTask(null, "my uncompleted task", false, ownerId),
				new MyTask(null, "my completed task", true, ownerId)
				));
	}
}
