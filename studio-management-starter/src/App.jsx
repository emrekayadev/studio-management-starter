import './App.css'
import { studio, rooms, members, trainers } from './data/studioData.js'

function App() {
  return (
    <main className="dashboard">
      <header>
        <p>{studio.name}</p>
        <h1>Yönetim Paneli</h1>
      </header>

      <section className="stats" aria-label="Stüdyo özeti">
        <article><strong>{rooms.length}</strong><p>Salon</p></article>
        <article><strong>{members.length}</strong><p>Üye</p></article>
        <article><strong>{trainers.length}</strong><p>Eğitmen</p></article>
      </section>
    </main>
  )
}

export default App