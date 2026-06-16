use std::{char::MAX, time::Duration};

use tauri::{AppHandle, Emitter};

const MAX_DEMO_SPEED: u32 = 130; // kph

#[tauri::command]
pub fn demo_speed(app: tauri::AppHandle) {
    tauri::async_runtime::spawn(async move {
        let mut speed = 0;

        let mut increasing: bool = true;

        loop {
            if increasing && speed < MAX_DEMO_SPEED {
                speed += 1;
                app.emit("speed-kph", speed).unwrap();
                app.emit("speed-mph", (speed as f32 / 1.609).round())
                    .unwrap();

                std::thread::sleep(Duration::from_millis(65));

                if speed == MAX_DEMO_SPEED {
                    increasing = false;
                    std::thread::sleep(Duration::from_secs(1));
                }
            } else if !increasing && speed > 0 {
                speed -= 1;
                app.emit("speed-kph", speed).unwrap();
                app.emit("speed-mph", (speed as f32 / 1.609).round())
                    .unwrap();

                std::thread::sleep(Duration::from_millis(55));

                if speed == 0 {
                    increasing = true;
                    std::thread::sleep(Duration::from_secs(1));
                }
            }
        }
    });
}
