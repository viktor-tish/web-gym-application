import TrainingCard from '../components/TrainingCard.jsx'
import { trainings } from '../data/trainings.js'
import './HomePage.css'

export default function HomePage() {
  return (
    <>
      <header>
        <h1>GymApp</h1>
        <p>Track your trainings, stay on top of your goals.</p>
      </header>

      <main>
        <h2>Upcoming Trainings</h2>
        <p>Sessions in registry: {trainings.length}</p>
        {trainings.length === 0 ? (
          <p>No trainings added yet.</p>
        ) : (
          <ul className="training-grid">
            {trainings.map((training) => (
              <li key={training.id}>
                <TrainingCard training={training} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  )
}
