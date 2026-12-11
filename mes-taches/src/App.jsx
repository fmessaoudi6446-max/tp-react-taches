
import { useEffect, useState } from 'react'

import Entete from './components/Entete.jsx'
import Pied from './components/Pied.jsx'
import Carte from './components/Carte.jsx'
import ListeTaches from './components/ListeTaches.jsx'
import Compteur from './components/Compteur.jsx'
import FormulaireAjout from './components/FormulaireAjout.jsx'
import Filtres from './components/Filtres.jsx'
import Statistiques from './components/Statistiques.jsx'
import Horloge from './components/Horloge.jsx'

function App() {
  const [taches, setTaches] = useState([])
  const [filtre, setFiltre] = useState('toutes')

  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)

  // Charger les tâches depuis le fichier JSON
  useEffect(() => {
    let annule = false

    fetch('/taches.json')
      .then((reponse) => {
        if (!reponse.ok) {
          throw new Error(`Erreur HTTP ${reponse.status}`)
        }
        return reponse.json()
      })
      .then((donnees) => {
        if (!annule) {
          setTaches(donnees)
        }
      })
      .catch((err) => {
        if (!annule) {
          setErreur(err.message)
        }
      })
      .finally(() => {
        if (!annule) {
          setChargement(false)
        }
      })

    return () => {
      annule = true
    }
  }, [])

  // Cocher ou décocher une tâche
  function basculerTache(id) {
    setTaches((anciennes) =>
      anciennes.map((tache) =>
        tache.id === id
          ? { ...tache, terminee: !tache.terminee }
          : tache
      )
    )
  }

  // Supprimer une tâche
  function supprimerTache(id) {
    setTaches((anciennes) =>
      anciennes.filter((tache) => tache.id !== id)
    )
  }

  // Ajouter une tâche
  function ajouterTache(titre) {
    const nouvelleTache = {
      id: Date.now(),
      titre,
      terminee: false,
    }

    setTaches((anciennes) => [...anciennes, nouvelleTache])
  }

  // Filtrer les tâches
  const tachesVisibles = taches.filter((tache) => {
    if (filtre === 'actives') return !tache.terminee
    if (filtre === 'terminees') return tache.terminee
    return true
  })

  // Calculer les tâches restantes
  const restantes = taches.filter(
    (tache) => !tache.terminee
  ).length

  // Modifier le titre de l'onglet
  useEffect(() => {
    document.title = `(${restantes}) Mes tâches`
  }, [restantes])

  return (
    <div className="app">
      <Entete
        titre="Mes tâches"
        sousTitre="Mon premier projet React"
      />

      <Carte titre="Heure actuelle">
        <Horloge />
      </Carte>

      <Carte titre="Compteur">
        <Compteur />
      </Carte>

      <Carte titre="Nouvelle tâche">
        <FormulaireAjout onAjouter={ajouterTache} />
      </Carte>

      <Carte titre="Ma liste">
        {chargement && (
          <p className="vide">Chargement des tâches…</p>
        )}

        {erreur && (
          <p className="erreur">
            Erreur : {erreur}
          </p>
        )}

        {!chargement && !erreur && (
          <>
            <Filtres
              filtre={filtre}
              onChanger={setFiltre}
            />

            <ListeTaches
              taches={tachesVisibles}
              onBasculer={basculerTache}
              onSupprimer={supprimerTache}
            />
          </>
        )}
      </Carte>

      <Carte titre="Statistiques">
        <Statistiques taches={taches} />
      </Carte>

      <Pied auteur="Mon nom" />
    </div>
  )
}

export default App
