import { useCallback, useState } from 'react'
import { FACETS, createInitialScores } from './data/facets'
import { RELATIONS } from './data/relations'
import AssessmentPanel from './components/AssessmentPanel/AssessmentPanel'
import GraphPanel from './components/Graph/GraphPanel'
import type { Scores } from './types'
import styles from './App.module.css'

function App() {
  const [scores, setScores] = useState<Scores>(() => createInitialScores(FACETS))

  const handleScoreChange = useCallback(
    (facetId: string, paramId: string, value: number) => {
      setScores(prev => ({
        ...prev,
        [facetId]: { ...prev[facetId], [paramId]: value },
      }))
    },
    []
  )

  return (
    <div className={styles.layout}>
      <aside className={styles.panel}>
        <AssessmentPanel
          facets={FACETS}
          scores={scores}
          onScoreChange={handleScoreChange}
        />
      </aside>
      <main className={styles.graph}>
        <GraphPanel
          facets={FACETS}
          relations={RELATIONS}
          scores={scores}
        />
      </main>
    </div>
  )
}

export default App
