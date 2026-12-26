import { useEffect, useState } from 'react'

export function useReadAloud(key) {
  const supported = 'speechSynthesis' in window
  const [speaking, setSpeaking] = useState(false)
  const stop = () => { if (supported) window.speechSynthesis.cancel(); setSpeaking(false) }
  useEffect(() => stop, [key])

  const speak = (text) => {
    stop()
    const parts = text.match(/[^.!?\n]+[.!?]*["”’]?/g)?.map((s) => s.trim()).filter(Boolean) ?? []
    parts.forEach((part, i) => {
      const say = new SpeechSynthesisUtterance(part)
      if (i === parts.length - 1) say.onend = () => setSpeaking(false)
      window.speechSynthesis.speak(say)
    })
    setSpeaking(parts.length > 0)
  }
  return { supported, speaking, speak, stop }
}
