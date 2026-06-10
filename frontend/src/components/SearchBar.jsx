import React from 'react'
import { useDebounce } from '../hooks/useDebounce'

export default function SearchBar({ value, onChange, placeholder = 'Search...', debounceMs = 300 }) {
  const debouncedOnChange = useDebounce(onChange, debounceMs)

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 400 }}>
      <svg
        width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="#64748b" strokeWidth="2"
        style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
      >
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <input
        type="text"
        value={value}
        onChange={e => debouncedOnChange(e.target.value)}
        placeholder={placeholder}
        className="input-dark"
        style={{ width: '100%', padding: '10px 12px 10px 36px', fontSize: 14 }}
      />
    </div>
  )
}
