use std::time::{Duration, Instant};

use tauri::Emitter;

use crate::physics::Vehicle;

const MAX_DEMO_SPEED: u32 = 130; // kph

const FPS: u32 = 120;

const DELTA_TIMESTEP: f32 = 1.0 / FPS as f32; // 16 ms (60 Hz)

#[tauri::command]
pub fn demo_speed(app: tauri::AppHandle) {
    tauri::async_runtime::spawn(async move {
        let TARGET_TIMESTEP: Duration = Duration::from_secs_f32(DELTA_TIMESTEP);

        let mut speed = 0;

        let mut delta: f32 = 0.0;

        let mut increasing: bool = true;

        let mut vehicle: Vehicle = Vehicle::new(
            2000.0, // mass in kg
            0.0,    // initial velocity in m/s
            2.2,    // frontal area in m^2
            0.3,    // drag coefficient (Cd)
            0.015,  // rolling resistance coefficient (Cr)
            150.0,  // applied power in kW
        );

        let mut calculatedVelocity: f32 = 0.0;

        loop {
            let loop_start_time: Instant = Instant::now();
            
            // calculatedVelocity = vehicle.get_velocity(delta);

            // app.emit("speed-kph", calculatedVelocity).unwrap();
            // app.emit("speed-mph", (calculatedVelocity as f32 / 1.609).round())
            //     .unwrap();
            
            if increasing && speed < MAX_DEMO_SPEED {
                speed += 1;
                app.emit("speed-kph", speed).unwrap();
                app.emit("speed-mph", (speed as f32 / 1.609).round())
                    .unwrap();

                if speed == MAX_DEMO_SPEED {
                    increasing = false;
                }
            } else if !increasing && speed > 0 {
                speed -= 1;
                app.emit("speed-kph", speed).unwrap();
                app.emit("speed-mph", (speed as f32 / 1.609).round())
                    .unwrap();

                if speed == 0 {
                    increasing = true;
                    delta = 0.0;
                }
            }
            delta += DELTA_TIMESTEP;

            let elapsed_loop_time: Duration = loop_start_time.elapsed();

            if elapsed_loop_time < TARGET_TIMESTEP {
                std::thread::sleep(TARGET_TIMESTEP - elapsed_loop_time);
            } else {
                eprintln!("Current loop iteration exceeds the target timestep, simulation is running slower than specified. {:?} FPS", 1.0 / elapsed_loop_time.as_secs_f32());
            }
        }
    });
}
