const mermaid = `erDiagram
    Users ||--o| Patients : "is a"
    Users ||--o| Doctors : "is a"
    Patients ||--o{ Appointments : books
    Doctors ||--o{ Doctor_Clinics : "works at"
    Clinics ||--o{ Doctor_Clinics : hosts
    Doctors ||--o{ Appointment_Slots : has
    Clinics ||--o{ Appointment_Slots : provides
    Appointment_Slots ||--o| Appointments : "reserved for"
    Appointments ||--o| Reviews : receives
    Patients ||--o{ Reviews : writes
    Doctors ||--o{ Reviews : reviewed_in`;

console.log(Buffer.from(mermaid).toString('base64'));
