import { useState } from 'react'
import { FileText, ExternalLink, Check, Minus, X, Download, Edit3, Shield, Upload, Terminal, Sparkles, Zap, Code2, GitBranch, ChevronRight, LayoutGrid, FolderOpen, Clock, Target, ShieldCheck, Users } from 'lucide-react'
import { signInWithGoogle } from '../lib/supabase'

export default function LandingPage() {
  const [loading, setLoading] = useState(false)

  const handleGoogleSignIn = async () => {
    setLoading(true)
    await signInWithGoogle()
    setLoading(false)
  }

  return (
    <div className="min-h-screen hero-gradient relative overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-40 pointer-events-none" />

      <header className="relative z-50 sticky top-0">
        <div className="glass border-b border-secondary-100/50">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img src="/logo.svg" alt="GrantKit" className="h-10 w-auto rounded-xl" />
                <div className="absolute -inset-1 bg-electric-500/20 rounded-xl blur-lg -z-10" />
              </div>
              <span className="text-xl font-bold text-secondary-900 tracking-tight">GrantKit</span>
            </div>
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="btn btn-primary gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="spinner" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </div>
        </div>
      </header>

      <section className="relative max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="absolute top-20 left-10 w-64 h-64 bg-electric-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute top-40 right-10 w-48 h-48 bg-electric-500/5 rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }} />

        <div className="relative">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-midnight-900 text-white text-sm font-medium mb-8 animate-fade-in">
            <Sparkles size={14} className="text-electric-400" />
            <span>For AI-native teams</span>
            <ChevronRight size={14} className="text-midnight-400" />
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-secondary-900 mb-8 tracking-tight leading-[1.1] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            You use AI agents for code.
            <br />
            <span className="gradient-text">Now use them for grants.</span>
          </h1>

          <p className="text-xl md:text-2xl text-secondary-500 mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            GrantKit syncs your proposals to local markdown files so <span className="text-secondary-700 font-medium">Claude Code</span>, <span className="text-secondary-700 font-medium">Cursor</span>, and other AI tools can help you write them.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="btn btn-electric text-lg px-8 py-4 glow-subtle hover:glow disabled:opacity-50"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {loading ? 'Signing in...' : 'Get started with Google'}
            </button>
            <a
              href="https://github.com/GrantKit/grantkit"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary text-lg px-8 py-4"
            >
              <Terminal size={20} />
              View on GitHub
            </a>
          </div>

          <div className="flex items-center justify-center gap-6 mt-8 text-sm text-secondary-400 animate-fade-in" style={{ animationDelay: '400ms' }}>
            <span className="flex items-center gap-2">
              <Code2 size={16} className="text-electric-500" />
              Open source
            </span>
            <span className="w-1 h-1 rounded-full bg-secondary-300" />
            <span className="flex items-center gap-2">
              <Shield size={16} className="text-electric-500" />
              NSF validated
            </span>
            <span className="w-1 h-1 rounded-full bg-secondary-300" />
            <span className="flex items-center gap-2">
              <Zap size={16} className="text-electric-500" />
              Free forever
            </span>
          </div>
        </div>
      </section>

      <section className="relative max-w-6xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-6 stagger">
          <div className="card feature-card p-8 hover-lift cursor-default animate-fade-in-up">
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-electric-500/20 to-electric-500/5 flex items-center justify-center mb-6 border border-electric-500/20">
                <LayoutGrid className="w-7 h-7 text-electric-600" />
              </div>
              <h3 className="text-xl font-bold text-secondary-900 mb-3">Track Applications</h3>
              <p className="text-secondary-500 leading-relaxed">
                Keep all your grant applications in one place. See deadlines, status, and requested amounts at a glance.
              </p>
            </div>
          </div>

          <div className="card feature-card p-8 hover-lift cursor-default animate-fade-in-up">
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-success-500/20 to-success-500/5 flex items-center justify-center mb-6 border border-success-500/20">
                <Target className="w-7 h-7 text-success-600" />
              </div>
              <h3 className="text-xl font-bold text-secondary-900 mb-3">Manage Responses</h3>
              <p className="text-secondary-500 leading-relaxed">
                Edit and track progress on each response. Word counts, character limits, and completion status built in.
              </p>
            </div>
          </div>

          <div className="card feature-card p-8 hover-lift cursor-default animate-fade-in-up">
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-warning-500/20 to-warning-500/5 flex items-center justify-center mb-6 border border-warning-500/20">
                <Users className="w-7 h-7 text-warning-600" />
              </div>
              <h3 className="text-xl font-bold text-secondary-900 mb-3">Team Collaboration</h3>
              <p className="text-secondary-500 leading-relaxed">
                Everyone on your team can access and edit grants. No more version conflicts or email chains.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-secondary-900 mb-4 tracking-tight">Why not just use Grantable?</h2>
          <p className="text-xl text-secondary-500 max-w-2xl mx-auto">
            Other grant tools have their own AI built in. But you already have Claude Code. GrantKit gets out of the way.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-b from-electric-500/10 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative card p-8 border-2 border-transparent group-hover:border-electric-500/30 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-midnight-900 flex items-center justify-center mb-6">
                <Terminal className="w-6 h-6 text-electric-400" />
              </div>
              <h3 className="text-xl font-bold text-secondary-900 mb-3">Open Source + CLI</h3>
              <p className="text-secondary-500 leading-relaxed">
                Your proposals live in Git. Use Claude Code, Cursor, or any AI tool to craft responses locally. Full control over your data.
              </p>
            </div>
          </div>

          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-b from-electric-500/10 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative card p-8 border-2 border-transparent group-hover:border-electric-500/30 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-midnight-900 flex items-center justify-center mb-6">
                <GitBranch className="w-6 h-6 text-electric-400" />
              </div>
              <h3 className="text-xl font-bold text-secondary-900 mb-3">Web + Local Hybrid</h3>
              <p className="text-secondary-500 leading-relaxed">
                Edit in the web app for quick updates. Use your local editor for deep work. Changes sync automatically.
              </p>
            </div>
          </div>

          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-b from-electric-500/10 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative card p-8 border-2 border-transparent group-hover:border-electric-500/30 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-midnight-900 flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6 text-electric-400" />
              </div>
              <h3 className="text-xl font-bold text-secondary-900 mb-3">Automated Validators</h3>
              <p className="text-secondary-500 leading-relaxed">
                NSF compliance checking built-in. Validate page limits, formatting rules, and required sections before submission.
              </p>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden border-2 border-midnight-100">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-midnight-100">
                  <th className="text-left p-5 font-semibold text-secondary-900 bg-midnight-50">Feature</th>
                  <th className="text-center p-5 font-bold text-midnight-900 bg-electric-500/10 border-x border-electric-500/20">
                    <span className="flex items-center justify-center gap-2">
                      <Sparkles size={16} className="text-electric-500" />
                      GrantKit
                    </span>
                  </th>
                  <th className="text-center p-5 font-medium text-secondary-500 bg-midnight-50">Instrumentl</th>
                  <th className="text-center p-5 font-medium text-secondary-500 bg-midnight-50">Grantable</th>
                  <th className="text-center p-5 font-medium text-secondary-500 bg-midnight-50">Google Docs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-midnight-100">
                <tr className="hover:bg-midnight-50/50 transition-colors">
                  <td className="p-5 text-secondary-700 font-medium">Open source</td>
                  <td className="p-5 text-center bg-electric-500/5"><Check className="w-5 h-5 text-success-500 mx-auto" /></td>
                  <td className="p-5 text-center"><X className="w-5 h-5 text-secondary-300 mx-auto" /></td>
                  <td className="p-5 text-center"><X className="w-5 h-5 text-secondary-300 mx-auto" /></td>
                  <td className="p-5 text-center"><X className="w-5 h-5 text-secondary-300 mx-auto" /></td>
                </tr>
                <tr className="hover:bg-midnight-50/50 transition-colors">
                  <td className="p-5 text-secondary-700 font-medium">Local CLI + AI tools</td>
                  <td className="p-5 text-center bg-electric-500/5"><Check className="w-5 h-5 text-success-500 mx-auto" /></td>
                  <td className="p-5 text-center"><X className="w-5 h-5 text-secondary-300 mx-auto" /></td>
                  <td className="p-5 text-center"><X className="w-5 h-5 text-secondary-300 mx-auto" /></td>
                  <td className="p-5 text-center"><Minus className="w-5 h-5 text-secondary-300 mx-auto" /></td>
                </tr>
                <tr className="hover:bg-midnight-50/50 transition-colors">
                  <td className="p-5 text-secondary-700 font-medium">NSF compliance validation</td>
                  <td className="p-5 text-center bg-electric-500/5"><Check className="w-5 h-5 text-success-500 mx-auto" /></td>
                  <td className="p-5 text-center"><X className="w-5 h-5 text-secondary-300 mx-auto" /></td>
                  <td className="p-5 text-center"><X className="w-5 h-5 text-secondary-300 mx-auto" /></td>
                  <td className="p-5 text-center"><X className="w-5 h-5 text-secondary-300 mx-auto" /></td>
                </tr>
                <tr className="hover:bg-midnight-50/50 transition-colors">
                  <td className="p-5 text-secondary-700 font-medium">Web collaboration</td>
                  <td className="p-5 text-center bg-electric-500/5"><Check className="w-5 h-5 text-success-500 mx-auto" /></td>
                  <td className="p-5 text-center"><Check className="w-5 h-5 text-success-500 mx-auto" /></td>
                  <td className="p-5 text-center"><Check className="w-5 h-5 text-success-500 mx-auto" /></td>
                  <td className="p-5 text-center"><Check className="w-5 h-5 text-success-500 mx-auto" /></td>
                </tr>
                <tr className="hover:bg-midnight-50/50 transition-colors">
                  <td className="p-5 text-secondary-700 font-medium">Price</td>
                  <td className="p-5 text-center bg-electric-500/5">
                    <span className="font-bold text-success-600">Free</span>
                  </td>
                  <td className="p-5 text-center text-secondary-500">$179-299/mo</td>
                  <td className="p-5 text-center text-secondary-500">$49-199/mo</td>
                  <td className="p-5 text-center text-secondary-500">Free</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-midnight-900" />
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(0, 212, 255, 0.15) 0%, transparent 50%)'
        }} />

        <div className="relative max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4 tracking-tight">How it works</h2>
            <p className="text-xl text-midnight-300 max-w-2xl mx-auto">
              GrantKit syncs between local files and the cloud. Use AI tools locally, collaborate in the browser.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-16">
            {[
              { icon: Download, label: 'Pull', desc: 'Download grants to local markdown files', step: 1 },
              { icon: Edit3, label: 'Edit', desc: 'Use Claude Code, Cursor, or any AI tool', step: 2 },
              { icon: Shield, label: 'Validate', desc: 'Check NSF compliance automatically', step: 3 },
              { icon: Upload, label: 'Push', desc: 'Sync changes back to the cloud', step: 4 },
            ].map(({ icon: Icon, label, desc, step }) => (
              <div key={step} className="relative group">
                <div className="absolute inset-0 bg-gradient-to-b from-electric-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-midnight-800/50 backdrop-blur border border-midnight-700 rounded-2xl p-6 text-center hover:border-electric-500/50 transition-colors">
                  <div className="w-14 h-14 rounded-2xl bg-electric-500/10 border border-electric-500/30 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-7 h-7 text-electric-400" />
                  </div>
                  <div className="text-xs font-bold text-electric-400 uppercase tracking-wider mb-2">Step {step}</div>
                  <h3 className="text-lg font-bold text-white mb-2">{label}</h3>
                  <p className="text-sm text-midnight-300">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="terminal shadow-2xl">
            <div className="terminal-header">
              <div className="terminal-dot bg-danger-500" />
              <div className="terminal-dot bg-warning-500" />
              <div className="terminal-dot bg-success-500" />
              <span className="ml-4 text-midnight-400 text-sm">Terminal</span>
            </div>
            <div className="terminal-body space-y-4">
              <div>
                <span className="text-midnight-500"># Install GrantKit CLI</span>
                <div className="text-electric-400">$ pip install grantkit</div>
              </div>
              <div>
                <span className="text-midnight-500"># Pull grants from the cloud</span>
                <div className="text-electric-400">$ grantkit sync pull</div>
                <div className="text-success-400 ml-2">Pulled 10 grants, 94 responses</div>
              </div>
              <div>
                <span className="text-midnight-500"># Edit with your favorite AI tool</span>
                <div className="text-electric-400">$ claude "improve the broader impacts section"</div>
              </div>
              <div>
                <span className="text-midnight-500"># Validate NSF compliance</span>
                <div className="text-electric-400">$ grantkit validate</div>
                <div className="text-success-400 ml-2">All checks passed</div>
              </div>
              <div>
                <span className="text-midnight-500"># Push changes back</span>
                <div className="text-electric-400">$ grantkit sync push</div>
                <div className="text-success-400 ml-2">Synced 3 responses to cloud</div>
              </div>
            </div>
          </div>

          <div className="mt-12 grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-electric-400" />
                Local File Structure
              </h3>
              <div className="bg-midnight-800/50 backdrop-blur rounded-xl border border-midnight-700 p-6 font-mono text-sm">
                <div className="text-midnight-300">
                  <div className="text-electric-400">my-grants/</div>
                  <div className="ml-4 text-midnight-400">nsf-cssi/</div>
                  <div className="ml-8">grant.yaml</div>
                  <div className="ml-8">responses/</div>
                  <div className="ml-12">abstract.md</div>
                  <div className="ml-12">broader_impacts.md</div>
                  <div className="ml-12">technical_approach.md</div>
                  <div className="ml-4 text-midnight-400">arnold-labor/</div>
                  <div className="ml-4 text-midnight-400">...</div>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-electric-400" />
                Response Format
              </h3>
              <div className="bg-midnight-800/50 backdrop-blur rounded-xl border border-midnight-700 p-6 font-mono text-sm">
                <div className="text-midnight-500">---</div>
                <div><span className="text-electric-400">title:</span> <span className="text-midnight-200">Broader Impacts</span></div>
                <div><span className="text-electric-400">key:</span> <span className="text-midnight-200">broader_impacts</span></div>
                <div><span className="text-electric-400">word_limit:</span> <span className="text-warning-400">2500</span></div>
                <div><span className="text-electric-400">status:</span> <span className="text-success-400">draft</span></div>
                <div className="text-midnight-500">---</div>
                <div className="mt-2 text-midnight-200"># Broader Impacts</div>
                <div className="text-midnight-400 mt-1">PolicyEngine democratizes...</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-20 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              { value: '$4.9M', label: 'Total Requested' },
              { value: '10', label: 'Active Grants' },
              { value: '94', label: 'Response Sections' },
              { value: '8', label: 'Foundations' },
            ].map(({ value, label }) => (
              <div key={label} className="relative group">
                <div className="absolute inset-0 bg-gradient-to-b from-electric-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="stat-value text-secondary-900 mb-2">{value}</div>
                  <div className="stat-label">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="card p-12 border-2 border-midnight-100 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-electric-500/5 via-transparent to-transparent" />
          <div className="relative">
            <h2 className="text-4xl font-bold text-secondary-900 mb-4 tracking-tight">Let your AI agent write your next grant</h2>
            <p className="text-xl text-secondary-500 mb-8">Sign in to try GrantKit. Currently in beta.</p>
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="btn btn-primary text-lg px-8 py-4 disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {loading ? 'Signing in...' : 'Sign in with Google'}
            </button>
          </div>
        </div>
      </section>

      <footer className="relative border-t border-secondary-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-sm text-secondary-500">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="GrantKit" className="h-8 w-auto rounded-lg" />
            <span className="font-semibold text-secondary-700">GrantKit</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://github.com/GrantKit" className="hover:text-secondary-700 transition-colors flex items-center gap-2">
              <Code2 size={16} />
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
