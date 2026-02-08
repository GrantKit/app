import { useState, useEffect } from 'react'
import { DollarSign, Save } from 'lucide-react'
import { cn } from '../utils/cn'
import { getBudget, updateBudget } from '../lib/supabase'

export default function BudgetForm({ grantId }) {
  const [budget, setBudget] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  const yearsInBudget = budget?.years_in_budget || 3

  useEffect(() => {
    async function loadBudget() {
      setLoading(true)
      const { data } = await getBudget(grantId)
      setBudget(data)
      setLoading(false)
    }
    loadBudget()
  }, [grantId])

  const handleSave = async () => {
    setSaving(true)
    await updateBudget(grantId, budget)
    setHasChanges(false)
    setSaving(false)
  }

  const updateField = (path, value) => {
    setBudget(prev => {
      const updated = JSON.parse(JSON.stringify(prev))
      const keys = path.split('.')
      let obj = updated
      for (let i = 0; i < keys.length - 1; i++) {
        if (!obj[keys[i]]) obj[keys[i]] = {}
        obj = obj[keys[i]]
      }
      obj[keys[keys.length - 1]] = value
      return updated
    })
    setHasChanges(true)
  }

  const formatCurrency = (val) => {
    if (val === null || val === undefined || val === '') return ''
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val)
  }

  const parseCurrency = (str) => {
    if (!str) return 0
    return parseInt(str.replace(/[^0-9.-]/g, '')) || 0
  }

  const calcTotals = () => {
    if (!budget) return { direct: 0, indirect: 0, total: 0 }

    const senior = budget.summary?.total?.senior_personnel || 0
    const other = budget.summary?.total?.other_personnel || 0
    const fringe = budget.summary?.total?.fringe_benefits || 0
    const equipment = budget.summary?.total?.equipment || 0
    const travel = budget.summary?.total?.travel || 0
    const participant = budget.summary?.total?.participant_support || 0
    const otherDirect = budget.summary?.total?.other_direct || 0

    const direct = senior + other + fringe + equipment + travel + participant + otherDirect
    const indirect = budget.summary?.total?.indirect || 0
    const total = direct + indirect

    return { direct, indirect, total }
  }

  const totals = calcTotals()

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-secondary-200 mb-8 p-6">
        <div className="animate-pulse flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary-200 rounded-lg"></div>
          <div className="h-6 bg-secondary-200 rounded w-32"></div>
        </div>
      </div>
    )
  }

  if (!budget) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-secondary-200 mb-8 p-6">
        <div className="flex items-center gap-3 text-secondary-400">
          <DollarSign size={20} />
          <span>No budget data. Run <code className="bg-secondary-100 px-2 py-1 rounded text-sm">grantkit sync push</code> to sync budget.yaml</span>
        </div>
      </div>
    )
  }

  const CurrencyInput = ({ value, onChange, className = '' }) => (
    <input
      type="text"
      value={formatCurrency(value)}
      onChange={(e) => onChange(parseCurrency(e.target.value))}
      className={cn(
        "w-24 px-2 py-1 text-right border border-secondary-200 rounded focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm",
        className
      )}
    />
  )

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-secondary-200 mb-8 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-6 flex items-center justify-between hover:bg-secondary-50 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="p-2 bg-green-100 text-green-600 rounded-lg">
            <DollarSign size={20} />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-secondary-900">Budget (Prime Organization)</h3>
            <p className="text-sm text-secondary-500">
              {formatCurrency(totals.total)} Total Requested • {yearsInBudget} Years
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {hasChanges && (
            <span className="text-xs text-amber-600 font-medium">Unsaved changes</span>
          )}
          <svg
            className={cn("w-5 h-5 text-secondary-400 transition-transform", expanded && "rotate-180")}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-secondary-100">
          {hasChanges && (
            <div className="p-4 bg-amber-50 border-b border-amber-100 flex justify-between items-center">
              <span className="text-sm text-amber-700">You have unsaved changes</span>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Budget'}
              </button>
            </div>
          )}

          <div className="border-b border-secondary-100">
            <div className="bg-[#1a5276] text-white px-4 py-2 font-semibold text-sm">
              Personnel Direct Costs
            </div>
            <table className="w-full text-sm">
              <thead className="bg-[#d4ac0d] text-white">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Section</th>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <th key={i} className="px-4 py-2 text-center font-medium" colSpan="3">
                      Year {i + 1}
                    </th>
                  ))}
                  <th className="px-4 py-2 text-right font-medium">Total Funds Requested</th>
                </tr>
                <tr className="bg-[#d4ac0d]/80 text-xs">
                  <th></th>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <>
                      <th key={`${i}-p`} className="px-2 py-1 text-center"># Personnel</th>
                      <th key={`${i}-m`} className="px-2 py-1 text-center">Months</th>
                      <th key={`${i}-f`} className="px-2 py-1 text-center">Funds</th>
                    </>
                  ))}
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-secondary-50">
                  <td className="px-4 py-2 font-medium" colSpan={1 + yearsInBudget * 3 + 1}>
                    A. Senior/Key Personnel
                  </td>
                </tr>
                {budget.personnel?.senior_key?.map((person, idx) => {
                  const getYearFunds = (y) => person[`year_${y + 1}`] ?? person.funds_per_year ?? 0
                  const getYearMonths = (y) => person[`year_${y + 1}_months`] ?? person.months_per_year
                  const totalFunds = [...Array(yearsInBudget)].reduce((sum, _, i) => sum + getYearFunds(i), 0)
                  return (
                  <tr key={idx} className="border-b border-secondary-100">
                    <td className="px-4 py-2 pl-8">{person.name} ({person.role})</td>
                    {[...Array(yearsInBudget)].map((_, yearIdx) => (
                      <>
                        <td key={`${yearIdx}-p`} className="px-2 py-2 text-center">1</td>
                        <td key={`${yearIdx}-m`} className="px-2 py-2 text-center">{getYearMonths(yearIdx)?.toFixed(2)}</td>
                        <td key={`${yearIdx}-f`} className="px-2 py-2 text-center">{formatCurrency(getYearFunds(yearIdx))}</td>
                      </>
                    ))}
                    <td className="px-4 py-2 text-right font-medium">
                      {formatCurrency(totalFunds)}
                    </td>
                  </tr>
                )})}

                <tr className="bg-secondary-50">
                  <td className="px-4 py-2 font-medium" colSpan={1 + yearsInBudget * 3 + 1}>
                    B. Other Personnel
                  </td>
                </tr>
                {budget.personnel?.other?.map((person, idx) => {
                  const getYearFunds = (y) => person[`year_${y + 1}`] ?? person.funds_per_year ?? 0
                  const getYearFte = (y) => person[`year_${y + 1}_fte`] ?? person.fte ?? 1
                  const totalFunds = [...Array(yearsInBudget)].reduce((sum, _, i) => sum + getYearFunds(i), 0)
                  return (
                  <tr key={idx} className="border-b border-secondary-100">
                    <td className="px-4 py-2 pl-8">{person.title || person.category}</td>
                    {[...Array(yearsInBudget)].map((_, yearIdx) => (
                      <>
                        <td key={`${yearIdx}-p`} className="px-2 py-2 text-center">1</td>
                        <td key={`${yearIdx}-m`} className="px-2 py-2 text-center">{(getYearFte(yearIdx) * 12).toFixed(2)}</td>
                        <td key={`${yearIdx}-f`} className="px-2 py-2 text-center">{formatCurrency(getYearFunds(yearIdx))}</td>
                      </>
                    ))}
                    <td className="px-4 py-2 text-right font-medium">
                      {formatCurrency(totalFunds)}
                    </td>
                  </tr>
                )})}

                <tr className="bg-secondary-50">
                  <td className="px-4 py-2 font-medium">C. Fringe Benefits ({(budget.fringe_benefits?.rate * 100 || 0)}%)</td>
                  {[...Array(yearsInBudget)].map((_, yearIdx) => (
                    <>
                      <td key={`${yearIdx}-p`} className="px-2 py-2"></td>
                      <td key={`${yearIdx}-m`} className="px-2 py-2"></td>
                      <td key={`${yearIdx}-f`} className="px-2 py-2 text-center">{formatCurrency(budget.summary?.[`year_${yearIdx + 1}`]?.fringe_benefits ?? budget.fringe_benefits?.funds_per_year)}</td>
                    </>
                  ))}
                  <td className="px-4 py-2 text-right font-medium">
                    {formatCurrency(budget.summary?.total?.fringe_benefits)}
                  </td>
                </tr>

                <tr className="bg-[#d4ac0d]/20 font-medium">
                  <td className="px-4 py-2">Total Salaries, Wages & Fringe Benefits (A-C)</td>
                  {[...Array(yearsInBudget)].map((_, yearIdx) => (
                    <>
                      <td key={`${yearIdx}-p`} className="px-2 py-2"></td>
                      <td key={`${yearIdx}-m`} className="px-2 py-2"></td>
                      <td key={`${yearIdx}-f`} className="px-2 py-2 text-center">
                        {formatCurrency(
                          (budget.summary?.[`year_${yearIdx + 1}`]?.senior_personnel || 0) +
                          (budget.summary?.[`year_${yearIdx + 1}`]?.other_personnel || 0) +
                          (budget.summary?.[`year_${yearIdx + 1}`]?.fringe_benefits || 0)
                        )}
                      </td>
                    </>
                  ))}
                  <td className="px-4 py-2 text-right">
                    {formatCurrency(
                      (budget.summary?.total?.senior_personnel || 0) +
                      (budget.summary?.total?.other_personnel || 0) +
                      (budget.summary?.total?.fringe_benefits || 0)
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="border-b border-secondary-100">
            <div className="bg-[#1a5276] text-white px-4 py-2 font-semibold text-sm">
              Additional Direct Costs
            </div>
            <table className="w-full text-sm">
              <thead className="bg-[#d4ac0d] text-white">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Section</th>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <th key={i} className="px-4 py-2 text-center font-medium">Year {i + 1}</th>
                  ))}
                  <th className="px-4 py-2 text-right font-medium">Total Funds Requested</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-secondary-100">
                  <td className="px-4 py-2 font-medium">D. Equipment</td>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <td key={i} className="px-4 py-2 text-center">$0</td>
                  ))}
                  <td className="px-4 py-2 text-right font-medium">$0</td>
                </tr>

                <tr className="bg-secondary-50">
                  <td className="px-4 py-2 font-medium">E. Travel</td>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <td key={i} className="px-4 py-2 text-center">
                      {formatCurrency(budget.summary?.[`year_${i + 1}`]?.travel)}
                    </td>
                  ))}
                  <td className="px-4 py-2 text-right font-medium">
                    {formatCurrency(budget.summary?.total?.travel)}
                  </td>
                </tr>
                {budget.travel?.domestic?.map((trip, idx) => (
                  <tr key={idx} className="border-b border-secondary-100 text-secondary-600">
                    <td className="px-4 py-2 pl-8 text-sm">{trip.description}</td>
                    {[...Array(yearsInBudget)].map((_, i) => (
                      <td key={i} className="px-4 py-2 text-center text-sm">
                        {formatCurrency(trip.funds_per_year)}
                      </td>
                    ))}
                    <td className="px-4 py-2 text-right text-sm">
                      {formatCurrency(trip.funds_per_year * yearsInBudget)}
                    </td>
                  </tr>
                ))}

                <tr className="border-b border-secondary-100">
                  <td className="px-4 py-2 font-medium">F. Participant Support Costs</td>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <td key={i} className="px-4 py-2 text-center">$0</td>
                  ))}
                  <td className="px-4 py-2 text-right font-medium">$0</td>
                </tr>

                <tr className="bg-secondary-50">
                  <td className="px-4 py-2 font-medium">G. Other Direct Costs</td>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <td key={i} className="px-4 py-2 text-center">
                      {formatCurrency(budget.summary?.[`year_${i + 1}`]?.other_direct)}
                    </td>
                  ))}
                  <td className="px-4 py-2 text-right font-medium">
                    {formatCurrency(budget.summary?.total?.other_direct)}
                  </td>
                </tr>
                {budget.other_direct_costs?.map((cost, idx) => (
                  <tr key={idx} className="border-b border-secondary-100 text-secondary-600">
                    <td className="px-4 py-2 pl-8 text-sm">{cost.description}</td>
                    {[...Array(yearsInBudget)].map((_, i) => (
                      <td key={i} className="px-4 py-2 text-center text-sm">
                        {formatCurrency(cost.funds_per_year)}
                      </td>
                    ))}
                    <td className="px-4 py-2 text-right text-sm">
                      {formatCurrency(cost.funds_per_year * yearsInBudget)}
                    </td>
                  </tr>
                ))}

                <tr className="bg-[#d4ac0d]/20 font-medium">
                  <td className="px-4 py-2">H. Total Direct Costs (A-G)</td>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <td key={i} className="px-4 py-2 text-center">
                      {formatCurrency(budget.summary?.[`year_${i + 1}`]?.total_direct)}
                    </td>
                  ))}
                  <td className="px-4 py-2 text-right">
                    {formatCurrency(budget.summary?.total?.total_direct)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <div className="bg-[#1a5276] text-white px-4 py-2 font-semibold text-sm">
              Indirect Costs
            </div>
            <table className="w-full text-sm">
              <thead className="bg-[#d4ac0d] text-white">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Section</th>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <th key={i} className="px-4 py-2 text-center font-medium">Year {i + 1}<br/><span className="text-xs font-normal">Rate x Base</span></th>
                  ))}
                  <th className="px-4 py-2 text-right font-medium">Total Funds Requested</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-secondary-100">
                  <td className="px-4 py-2 font-medium">I. Indirect Costs ({(budget.indirect_costs?.rate * 100 || 0)}% {budget.indirect_costs?.base?.toUpperCase()})</td>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <td key={i} className="px-4 py-2 text-center">
                      {formatCurrency(budget.summary?.[`year_${i + 1}`]?.indirect)}
                    </td>
                  ))}
                  <td className="px-4 py-2 text-right font-medium">
                    {formatCurrency(budget.summary?.total?.indirect)}
                  </td>
                </tr>

                <tr className="bg-[#1a5276] text-white font-bold">
                  <td className="px-4 py-3">J. Total Amount Requested (H + I)</td>
                  {[...Array(yearsInBudget)].map((_, i) => (
                    <td key={i} className="px-4 py-3 text-center">
                      {formatCurrency(budget.summary?.[`year_${i + 1}`]?.total)}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right text-lg">
                    {formatCurrency(budget.summary?.total?.total)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-secondary-50 text-sm text-secondary-600">
            <p>Use these values to fill the Research.gov budget form. Edit <code className="bg-white px-1 rounded">budget.yaml</code> locally and run <code className="bg-white px-1 rounded">grantkit sync push</code> to update.</p>
          </div>
        </div>
      )}
    </div>
  )
}
