// MODULE Singleton: the shortest way in TypeScript.
// A file normally runs once, so every import gets this same object.

class ClinicConfig {
  readonly clinicName = "City Clinic";
  readonly currency = "INR";
}

// Only the object is exported, not the class.
export const config = new ClinicConfig();
