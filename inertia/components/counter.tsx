import { useState } from 'react'

export function Counter() {
  const [counter, setCounter] = useState(0)

  return (
    <div
      style={{
        display: 'flex',
        gap: '1rem',
      }}
    >
      <h1>Counter: {counter}</h1>{' '}
      <button onClick={() => setCounter((prev) => prev + 1)}>+ Increment</button>
    </div>
  )
}
