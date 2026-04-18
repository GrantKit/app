import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function WaitlistPage({ email, onSignOut }) {
  const [submitted, setSubmitted] = useState(false)

  const handleJoinWaitlist = async () => {
    try {
      await supabase.from('waitlist').insert({ email })
    } catch {
      // Ignore errors (might already exist)
    }
    setSubmitted(true)
    setTimeout(() => onSignOut(), 3000)
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-6">
      <div className="pageframe max-w-md w-full p-10 text-center">
        <p className="eyebrow mb-6">Private beta</p>
        <h1 className="text-[2rem] leading-[1.05] mb-5">
          Thanks for your interest
          <span className="block display-italic text-accent">in GrantKit.</span>
        </h1>
        <p className="text-muted leading-[1.65] mb-8">
          We'll write to <code className="font-mono text-ink">{email}</code> when
          access opens. In the meantime, the CLI is open source —
          <code className="font-mono"> pip install grantkit</code>.
        </p>
        {!submitted ? (
          <button onClick={handleJoinWaitlist} className="btn btn-primary w-full">
            Join the waitlist
          </button>
        ) : (
          <p className="badge badge-ok justify-self-center">✓ You're on the list</p>
        )}
        <hr className="rule my-8" />
        <button onClick={onSignOut} className="text-sm text-muted link">
          Sign out
        </button>
      </div>
    </div>
  )
}
