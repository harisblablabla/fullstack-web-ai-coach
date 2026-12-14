import { useLoaderData } from "react-router";
import { usePatients } from "~/lib/hooks/usePatients";

export default function Patients() {
    const { patientsNotes, isLoading: patientsLoading } = usePatients();


    return (
        <div>
            <h1>Patients</h1>
            <ul>
                {patientsNotes.map((patientNote) => (
                    <li key={patientNote.id}>{patientNote.content}</li>
                ))}
            </ul>
        </div>
    );
}