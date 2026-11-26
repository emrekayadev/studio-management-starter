import './App.css'
import SpotlightCard from './components/SpotlightCard.jsx'
import { studio, rooms, members, trainers, sessions } from './data/studioData.js'

function App() {
  return (
    <main className="dashboard">
      <header>
        <p className="studio-name">🥊 {studio.name}</p>
        <h1>Yönetim Paneli</h1>
      </header>

      <section className="stats" aria-label="Stüdyo özeti">
        <SpotlightCard className="stat-card" spotlightColor="rgba(220, 38, 38, 0.6)">
          <strong>{rooms.length}</strong><p>Salon</p>
        </SpotlightCard>
        <SpotlightCard className="stat-card" spotlightColor="rgba(220, 38, 38, 0.6)">
          <strong>{members.length}</strong><p>Üye</p>
        </SpotlightCard>
        <SpotlightCard className="stat-card" spotlightColor="rgba(220, 38, 38, 0.6)">
          <strong>{trainers.length}</strong><p>Eğitmen</p>
        </SpotlightCard>
      </section>

      <section className="rooms">
        <h2>Salonlar ve Dersler</h2>
        <div className="room-list">
          {rooms.map((room) => (
            <article className="room-card" key={room.name}>
              <h3>{room.name}</h3>
              <ul>
                {room.lessons.map((lesson) => (
                  <li key={lesson}>{lesson}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="schedule">
        <h2>Bugünün Ders Programı</h2>
        <table>
          <thead>
            <tr>
              <th>Saat</th><th>Ders</th>
              <th>Salon</th><th>Eğitmen</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.id}>
                <td>{session.time}</td>
                <td>{session.lesson}</td>
                <td>{session.room}</td>
                <td>{session.trainer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  )
}

export default App
