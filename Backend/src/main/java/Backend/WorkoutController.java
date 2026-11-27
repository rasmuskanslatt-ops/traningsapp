package Backend;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/workouts")
@CrossOrigin(origins = "*")

public class WorkoutController {

    private final WorkoutRepository workoutRepo;

    public WorkoutController(WorkoutRepository workoutRepo) {
        this.workoutRepo = workoutRepo;
    }

    // Hämta alla pass (inklusive övningar och set!)
    @GetMapping
    public List<Workout> getAllWorkouts() {
        return workoutRepo.findAll();
    }

    @org.springframework.web.bind.annotation.PutMapping("/{id}/day")
    public Workout updateWorkoutDay(@PathVariable Long id, @RequestBody java.util.Map<String, Integer> body) {
        Workout workout = workoutRepo.findById(id).orElseThrow();
        workout.setDayOfWeek(body.get("dayOfWeek")); // Kan vara 1-7 eller null (för biblioteket)
        return workoutRepo.save(workout);
    }

    // Skapa ett nytt pass
    @PostMapping
    public Workout createWorkout(@RequestBody Workout workout) {
        return workoutRepo.save(workout);
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/{id}")
    public void deleteWorkout(@PathVariable Long id) {
        workoutRepo.deleteById(id);
    }

    // Hämta ett specifikt pass
    @GetMapping("/{id}")
    public Workout getWorkoutById(@PathVariable Long id) {
        return workoutRepo.findById(id).orElseThrow();
    }

    // Lägg till en övning (med set) i ett pass
    @PostMapping("/{id}/exercises")
    public Workout addExercise(@PathVariable Long id, @RequestBody Exercise exercise) {
        Workout workout = workoutRepo.findById(id).orElseThrow();
        exercise.setWorkout(workout);
        if (exercise.getSets() != null) {
            for (WorkoutSet set : exercise.getSets()) {
                set.setExercise(exercise);
            }
        }
        workout.getExercises().add(exercise);
        return workoutRepo.save(workout);
    }
}