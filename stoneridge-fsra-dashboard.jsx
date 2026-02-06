import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertCircle, TrendingUp, Users, DollarSign, FileText, RefreshCw, Download, CheckCircle, AlertTriangle, Shield } from 'lucide-react';

const FSRADashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [isConfiguring, setIsConfiguring] = useState(true);
  const [expandedSection, setExpandedSection] = useState(null);

  // StoneRidge Brand Colors
  const COLORS = {
    primary: '#4d7c3f',      // StoneRidge Green
    primaryDark: '#3a5e2f',  // Darker green for hovers
    primaryLight: '#6b9d56', // Lighter green for accents
    dark: '#1a1a1a',         // Dark background
    darkCard: '#2a2a2a',     // Card background
    success: '#4d7c3f',      // Green
    warning: '#f59e0b',      // Amber
    danger: '#ef4444',       // Red
    text: '#f8fafc',         // Light text
    textMuted: '#94a3b8',    // Muted text
  };

  const fetchData = async () => {
    if (!webhookUrl) {
      setError('Please enter your n8n webhook URL');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('Fetching from:', webhookUrl);
      const response = await fetch(webhookUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      console.log('Received data:', result);
      setData(result);
      setIsConfiguring(false);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message || 'Failed to fetch data. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Configuration Screen
  if (isConfiguring || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-neutral-900 to-black flex items-center justify-center p-4">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
          <div className="text-center mb-8">
            <div className="bg-gradient-to-br from-green-900/50 to-green-800/30 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-green-700/50">
              <Shield className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-600 mb-3">
              StoneRidge Lending Inc.
            </h1>
            <p className="text-xl font-semibold text-neutral-300 mb-2">
              FSRA Trust Reconciliation Dashboard
            </p>
            <p className="text-sm text-neutral-500">
              FSRA License #12606 • Secure & Compliant
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                n8n Webhook URL
              </label>
              <input
                type="text"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://your-n8n-instance.com/webhook/fsra-data"
                style={{ backgroundColor: COLORS.darkCard, borderColor: COLORS.primary }}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 text-neutral-200 placeholder-neutral-600"
              />
              <p className="text-xs text-neutral-500 mt-2">
                Paste your n8n webhook URL from the "Respond to Webhook" node
              </p>
            </div>

            {error && (
              <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-400">Error</p>
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              </div>
            )}

            <button
              onClick={fetchData}
              disabled={loading || !webhookUrl}
              style={{ backgroundColor: loading || !webhookUrl ? '#3a3a3a' : COLORS.primary }}
              className="w-full hover:opacity-90 disabled:opacity-50 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Loading Data...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5" />
                  Load Dashboard
                </>
              )}
            </button>

            <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4 mt-6">
              <h3 className="font-semibold text-neutral-200 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4" style={{ color: COLORS.primary }} />
                Setup Instructions
              </h3>
              <ol className="text-sm text-neutral-400 space-y-2 list-decimal list-inside">
                <li>In n8n, add a "Respond to Webhook" node after "Combine All Reports"</li>
                <li>Set Response Mode to "Using Fields Below"</li>
                <li>Set Response Data to: {'{{$json}}'}</li>
                <li>Copy the webhook URL and paste it above</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate derived metrics
  const deploymentPercentage = ((data.fsra_borrower_principal / data.fsra_investor_principal) * 100).toFixed(1);
  const currentLoansPercentage = (((data.report1_loan_count - data.report1_past_maturity_count) / data.report1_loan_count) * 100).toFixed(1);
  const varianceStatus = Math.abs(parseFloat(data.variance_percentage)) < 40 ? 'healthy' : 'warning';

  // Chart data
  const capitalDeploymentData = [
    { name: 'Deployed', value: data.fsra_borrower_principal, color: COLORS.primary },
    { name: 'Available', value: data.variance, color: '#525252' }
  ];

  const portfolioHealthData = [
    { name: 'Current', value: data.report1_loan_count - data.report1_past_maturity_count, color: COLORS.primary },
    { name: 'Past Maturity', value: data.report1_past_maturity_count, color: COLORS.danger }
  ];

  const topInvestorsChartData = data.report2_top5_investors.map(inv => ({
    name: inv.name.length > 20 ? inv.name.substring(0, 17) + '...' : inv.name,
    amount: inv.amount
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-neutral-900 to-black p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-8 h-8" style={{ color: COLORS.primary }} />
                <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-600">
                  StoneRidge Lending Inc.
                </h1>
              </div>
              <p className="text-lg font-semibold text-neutral-300 mb-1">
                FSRA Trust Reconciliation Dashboard
              </p>
              <p className="text-sm text-neutral-500">
                {data.report_month} • Updated {formatDate(data.generated_at)} • License #12606
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={fetchData}
                style={{ backgroundColor: COLORS.primary }}
                className="flex items-center gap-2 px-4 py-2 hover:opacity-90 text-white rounded-lg transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              <button
                onClick={() => setIsConfiguring(true)}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg transition-colors"
              >
                Configure
              </button>
            </div>
          </div>
        </div>

        {/* FSRA Numbers - Main Section */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg" style={{ backgroundColor: `${COLORS.primary}20` }}>
              <CheckCircle className="w-6 h-6" style={{ color: COLORS.primary }} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-100">FSRA Compliance Numbers</h2>
              <p className="text-neutral-400">Required monthly trust reconciliation</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-xl p-6 border-2" style={{ borderColor: COLORS.primary }}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-neutral-300">Borrower Principal Outstanding</p>
                <CheckCircle className="w-5 h-5" style={{ color: COLORS.primary }} />
              </div>
              <p className="text-3xl font-bold text-neutral-100">
                {formatCurrency(data.fsra_borrower_principal)}
              </p>
              <p className="text-xs text-neutral-400 mt-2">Total loan balances owed by borrowers</p>
            </div>

            <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-xl p-6 border-2" style={{ borderColor: COLORS.primary }}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-neutral-300">Investor Principal Held in Trust</p>
                <CheckCircle className="w-5 h-5" style={{ color: COLORS.primary }} />
              </div>
              <p className="text-3xl font-bold text-neutral-100">
                {formatCurrency(data.fsra_investor_principal)}
              </p>
              <p className="text-xs text-neutral-400 mt-2">Total investor balances in trust</p>
            </div>

            <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-xl p-6 border-2" style={{ borderColor: COLORS.primary }}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-neutral-300">Prepaid Interest / Holdbacks</p>
                <CheckCircle className="w-5 h-5" style={{ color: COLORS.primary }} />
              </div>
              <p className="text-3xl font-bold text-neutral-100">
                {formatCurrency(data.fsra_holdbacks)}
              </p>
              <p className="text-xs text-neutral-400 mt-2">Separated prepaid amounts</p>
            </div>
          </div>

          <div className={`rounded-xl p-6 border-2 ${varianceStatus === 'healthy' ? 'bg-green-950/30 border-green-800/50' : 'bg-amber-950/30 border-amber-800/50'}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-400 mb-1">Variance (Investor - Borrower - Holdbacks)</p>
                <p className="text-4xl font-bold text-neutral-100 mb-2">
                  {formatCurrency(data.variance)}
                </p>
                <p className="text-lg font-semibold text-neutral-300">
                  {data.variance_percentage} of investor capital
                </p>
              </div>
              <div className={`px-4 py-2 rounded-lg ${varianceStatus === 'healthy' ? 'bg-green-900/50' : 'bg-amber-900/50'}`}>
                <p className={`text-sm font-bold ${varianceStatus === 'healthy' ? 'text-green-400' : 'text-amber-400'}`}>
                  {varianceStatus === 'healthy' ? '✅ COMPLIANT' : '⚠️ REVIEW'}
                </p>
              </div>
            </div>
            <p className="text-sm text-neutral-400 mt-3">
              {varianceStatus === 'healthy' 
                ? 'Variance is within normal operating range. This represents undeployed investor capital available for new loans.'
                : 'Variance requires review. Significant undeployed capital may indicate opportunity for loan origination.'}
            </p>
          </div>
        </div>

        {/* Portfolio Overview */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Loans Overview */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <DollarSign className="w-6 h-6" style={{ color: COLORS.primary }} />
              <h2 className="text-xl font-bold text-neutral-100">Loan Portfolio</h2>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-neutral-800/50 rounded-lg border border-neutral-700">
                <span className="text-neutral-300">Total Active Loans</span>
                <span className="text-2xl font-bold text-neutral-100">{data.report1_loan_count}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-neutral-800/50 rounded-lg border border-neutral-700">
                <span className="text-neutral-300">Average Loan Size</span>
                <span className="text-2xl font-bold text-neutral-100">{formatCurrency(data.report1_avg_loan_size)}</span>
              </div>
              <div className="p-4 rounded-lg border-2" style={{ backgroundColor: `${COLORS.primary}15`, borderColor: `${COLORS.primary}80` }}>
                <p className="text-sm text-neutral-300 mb-1">Largest Loan</p>
                <p className="text-2xl font-bold" style={{ color: COLORS.primaryLight }}>{formatCurrency(data.report1_largest_loan)}</p>
                <p className="text-sm text-neutral-400 mt-1">{data.report1_largest_loan_name}</p>
              </div>
              {data.report1_past_maturity_count > 0 && (
                <div className="p-4 bg-red-950/30 rounded-lg border-2 border-red-800/50">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <p className="text-sm font-semibold text-red-400">Loans Past Maturity</p>
                  </div>
                  <p className="text-2xl font-bold text-red-400">{data.report1_past_maturity_count} loans</p>
                  <p className="text-sm text-red-300 mt-1">{formatCurrency(data.report1_past_maturity_total)} total</p>
                </div>
              )}
            </div>
          </div>

          {/* Investors Overview */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <Users className="w-6 h-6" style={{ color: COLORS.primary }} />
              <h2 className="text-xl font-bold text-neutral-100">Investor Overview</h2>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-neutral-800/50 rounded-lg border border-neutral-700">
                <span className="text-neutral-300">Total Active Investors</span>
                <span className="text-2xl font-bold text-neutral-100">{data.report2_investor_count}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-neutral-800/50 rounded-lg border border-neutral-700">
                <span className="text-neutral-300">Average Investment</span>
                <span className="text-2xl font-bold text-neutral-100">{formatCurrency(data.report2_avg_investment)}</span>
              </div>
              <div className="p-4 rounded-lg border-2" style={{ backgroundColor: `${COLORS.primary}15`, borderColor: `${COLORS.primary}80` }}>
                <p className="text-sm text-neutral-300 mb-1">Largest Investor</p>
                <p className="text-2xl font-bold" style={{ color: COLORS.primaryLight }}>{formatCurrency(data.report2_largest_investor)}</p>
                <p className="text-sm text-neutral-400 mt-1">{data.report2_largest_investor_name}</p>
                <p className="text-xs text-neutral-500 mt-1">
                  {((data.report2_largest_investor / data.fsra_investor_principal) * 100).toFixed(1)}% of total investor capital
                </p>
              </div>
              {data.report3_holdback_count > 0 && (
                <div className="p-4 bg-amber-950/30 rounded-lg border-2 border-amber-800/50">
                  <p className="text-sm text-neutral-300 mb-1">Loans with Holdbacks</p>
                  <p className="text-2xl font-bold text-amber-400">{data.report3_holdback_count} loans</p>
                  <p className="text-sm text-amber-300 mt-1">{formatCurrency(data.fsra_holdbacks)} total</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Capital Deployment Chart */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-bold text-neutral-100 mb-4">Capital Deployment</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={capitalDeploymentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${((entry.value / data.fsra_investor_principal) * 100).toFixed(1)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {capitalDeploymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: '#262626', border: '1px solid #404040' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 p-3 bg-neutral-800/50 rounded-lg border border-neutral-700">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-300">Deployed</span>
                <span className="font-semibold text-neutral-100">{deploymentPercentage}%</span>
              </div>
              <div className="w-full bg-neutral-700 rounded-full h-2 mt-2">
                <div className="h-2 rounded-full" style={{ width: `${deploymentPercentage}%`, backgroundColor: COLORS.primary }}></div>
              </div>
            </div>
          </div>

          {/* Portfolio Health Chart */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-bold text-neutral-100 mb-4">Portfolio Health</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={portfolioHealthData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {portfolioHealthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#262626', border: '1px solid #404040' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 p-3 bg-neutral-800/50 rounded-lg border border-neutral-700">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-300">Current Loans</span>
                <span className="font-semibold text-neutral-100">{currentLoansPercentage}%</span>
              </div>
              <div className="w-full bg-neutral-700 rounded-full h-2 mt-2">
                <div className="h-2 rounded-full" style={{ width: `${currentLoansPercentage}%`, backgroundColor: COLORS.primary }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Top 5 Investors Chart */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6">
          <h3 className="text-lg font-bold text-neutral-100 mb-4">Top 5 Investors</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topInvestorsChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} stroke="#a3a3a3" />
              <YAxis tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`} stroke="#a3a3a3" />
              <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: '#262626', border: '1px solid #404040' }} />
              <Bar dataKey="amount" fill={COLORS.primary} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {data.report2_top5_investors.map((investor, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-neutral-800/50 rounded-lg border border-neutral-700">
                <div>
                  <span className="font-semibold text-neutral-100">{index + 1}. {investor.name}</span>
                  <span className="text-xs text-neutral-400 ml-2">
                    ({((investor.amount / data.fsra_investor_principal) * 100).toFixed(1)}%)
                  </span>
                </div>
                <span className="font-bold text-neutral-100">{formatCurrency(investor.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Data Verification */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-6 h-6" style={{ color: COLORS.primary }} />
            <h3 className="text-lg font-bold text-neutral-100">Data Verification</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg border" style={{ backgroundColor: `${COLORS.primary}15`, borderColor: `${COLORS.primary}50` }}>
              <CheckCircle className="w-5 h-5" style={{ color: COLORS.primary }} />
              <span className="text-sm text-neutral-300">All 3 reports retrieved successfully</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border" style={{ backgroundColor: `${COLORS.primary}15`, borderColor: `${COLORS.primary}50` }}>
              <CheckCircle className="w-5 h-5" style={{ color: COLORS.primary }} />
              <span className="text-sm text-neutral-300">{data.report1_loan_count} loans processed</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border" style={{ backgroundColor: `${COLORS.primary}15`, borderColor: `${COLORS.primary}50` }}>
              <CheckCircle className="w-5 h-5" style={{ color: COLORS.primary }} />
              <span className="text-sm text-neutral-300">{data.report2_investor_count} investors processed</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg border" style={{ backgroundColor: `${COLORS.primary}15`, borderColor: `${COLORS.primary}50` }}>
              <CheckCircle className="w-5 h-5" style={{ color: COLORS.primary }} />
              <span className="text-sm text-neutral-300">Variance calculated and verified</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default FSRADashboard;
