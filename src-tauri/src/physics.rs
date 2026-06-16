const G: f32 = 9.81; // m/s^2
const AIR_DENSITY: f32 = 1.225; // kg/m^3

const MAX_RANGE: u32 = 400;

#[tauri::command]
pub fn get_max_range() -> u32 {
    MAX_RANGE
}

pub struct Vehicle {
    mass: f32,                // m: kg
    velocity: f32,            // v: m/s
    frontal_area: f32,        // A: m^2
    drag_coefficient: f32,    // Cd: dimensionless
    rolling_coefficient: f32, // Cr: dimensionless
    applied_power: f32,       // P: kW
}

impl Vehicle {
    pub fn new(
        mass: f32,
        velocity: f32,
        frontal_area: f32,
        drag_coefficient: f32,
        rolling_coefficient: f32,
        applied_power: f32,
    ) -> Self {
        Self {
            mass,
            velocity,
            frontal_area,
            drag_coefficient,
            rolling_coefficient,
            applied_power,
        }
    }

    pub fn get_velocity(&mut self, delta: f32) -> f32 {
        let force_drag: f32 =
            0.5 * AIR_DENSITY * self.velocity.powf(2.0) * self.drag_coefficient * self.frontal_area; // Fd = 1/2 * ρ * v^2 * Cd * A

        let force_rolling: f32 = self.mass * G * self.rolling_coefficient; // Fr = m * g * Cr

        let total_resistance_force: f32 = force_drag + force_rolling; // F_total = Fd + Fr

        let mut supplied_force: f32 = 0.0;

        if self.velocity == 0.0 {
            self.velocity = 0.001;
        }

        supplied_force = (self.applied_power * 1000.0) / self.velocity; // P = F * v => F = P / v

        let net_force: f32 = supplied_force - total_resistance_force; // F_net = F_supplied - F_total

        let acceleration: f32 = net_force / self.mass; // a = F_net / m

        self.velocity = acceleration * delta;

        self.velocity.round()
    }
}
