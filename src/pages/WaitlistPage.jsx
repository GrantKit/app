import { useState } from 'react'
import { Mail, Check } from 'lucide-react'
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
    setTimeout(() => {
      onSignOut()
    }, 3000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary-50 to-white flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl border border-secondary-200 shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <Mail className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-secondary-900 mb-3">
          Thanks for your interest!
        </h1>
        <p className="text-secondary-600 mb-6">
          GrantKit is currently in private beta. We'll notify you at <strong>{email}</strong> when we open up access.
        </p>
        {!submitted ? (
          <button
            onClick={handleJoinWaitlist}
            className="w-full px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
          >
            Join the waitlist
          </button>
        ) : (
          <div className="flex items-center justify-center gap-2 text-green-600 font-medium">
            <Check className="w-5 h-5" />
            You're on the list!
          </div>
        )}
        <button
          onClick={onSignOut}
          className="mt-4 text-sm text-secondary-500 hover:text-secondary-700"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}
