```jsx
import React, { useState, useMemo, useEffect } from 'react';

const App = () => {
  // Official cost prices
  const costPrices = {
    'SM B310e': 9396,
    'SM B311V': 21419,
    'Nokia 2720': 21911,
    'SM E1272': 14386,
    'Nokia 5310': 13772
  };

  // --- PERSISTENCE LOGIC ---
  const [sales, setSales] = useState(() => {
    const saved = localStorage.getItem('shop_sales');
    return saved ? JSON.parse(saved) : [];
  });

  const [loans, setLoans] = useState(() => {
    const saved = localStorage.getItem('shop_loans');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('shop_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('shop_loans', JSON.stringify(loans));
  }, [loans]);

  // --- STATE FOR INPUTS ---
  const [newSale, setNewSale] = useState({ item: 'Nokia 5310', qty: 1, salePrice: 0 });
  const [newLoan, setNewLoan] = useState({ person: '', amount: 0, type: 'loan' });

  // --- ACTIONS ---
  const addSale = () => {
    if (newSale.qty <= 0 || newSale.salePrice <= 0) {
      alert('Please enter valid quantity and sale price');
      return;
    }
    
    const sale = {
      id: Date.now(),
      item: newSale.item,
      qty: parseInt(newSale.qty),
      salePrice: parseFloat(newSale.salePrice),
      timestamp: new Date().toISOString()
    };
    
    setSales([...sales, sale]);
    setNewSale({ item: 'Nokia 5310', qty: 1, salePrice: 0 });
  };

  const addLoanTransaction = () => {
    if (!newLoan.person.trim() || newLoan.amount <= 0) {
      alert('Please enter valid person name and amount');
      return;
    }
    
    const transaction = {
      id: Date.now(),
      person: newLoan.person.trim(),
      amount: parseFloat(newLoan.amount),
      type: newLoan.type,
      timestamp: new Date().toISOString()
    };
    
    setLoans([...loans, transaction]);
    setNewLoan({ person: '', amount: 0, type: 'loan' });
  };

  // --- EDIT/DELETE LOGIC ---
  const deleteSale = (id) => {
    if (window.confirm("Are you sure you want to delete this sale transaction?")) {
      setSales(sales.filter(s => s.id !== id));
    }
  };

  const deleteLoan = (id) => {
    if (window.confirm("Are you sure you want to delete this loan transaction?")) {
      setLoans(loans.filter(l => l.id !== id));
    }
  };

  const clearData = () => {
    if (window.confirm("⚠️ WARNING: This will permanently delete ALL sales and loan records. Are you absolutely sure?")) {
      setSales([]);
      setLoans([]);
      localStorage.removeItem('shop_sales');
      localStorage.removeItem('shop_loans');
    }
  };

  // --- CALCULATIONS ---
  const salesDetails = useMemo(() => {
    return sales.map(sale => {
      const costPrice = costPrices[sale.item] || 0;
      const profitPerUnit = sale.salePrice - costPrice;
      const totalProfit = profitPerUnit * sale.qty;
      return {
        ...sale,
        costPrice,
        profitPerUnit,
        totalProfit
      };
    });
  }, [sales, costPrices]);

  const totalProfit = useMemo(() => {
    return salesDetails.reduce((sum, s) => sum + s.totalProfit, 0);
  }, [salesDetails]);

  const loanLedger = useMemo(() => {
    const ledger = {};
    loans.forEach(tx => {
      if (!ledger[tx.person]) {
        ledger[tx.person] = { 
          person: tx.person, 
          totalLoaned: 0, 
          totalRepaid: 0 
        };
      }
      
      if (tx.type === 'loan') {
        ledger[tx.person].totalLoaned += tx.amount;
      } else if (tx.type === 'repayment') {
        ledger[tx.person].totalRepaid += tx.amount;
      }
    });
    
    return Object.values(ledger).map(entry => ({
      ...entry,
      remainingBalance: entry.totalLoaned - entry.totalRepaid
    }));
  }, [loans]);

  const accountantLoanBalance = useMemo(() => {
    const accountantEntry = loanLedger.find(entry => 
      entry.person.toLowerCase() === 'me' || entry.person.toLowerCase() === 'accountant'
    );
    return accountantEntry ? accountantEntry.remainingBalance : 0;
  }, [loanLedger]);

  const myShareBeforeDeduction = totalProfit / 2;
  const myShareAfterDeduction = myShareBeforeDeduction - accountantLoanBalance;
  const savings = totalProfit / 2;

  // --- FORMATTING HELPERS ---
  const formatCurrency = (amount) => {
    const absAmount = Math.abs(amount);
    return `₦${absAmount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })}`;
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 bg-white p-6 rounded-2xl shadow-lg border border-indigo-100">
          <div className="mb-4 md:mb-0">
            <h1 className="text-3xl md:text-4xl font-black text-indigo-900">Shop Financial Tracker Pro</h1>
            <p className="text-gray-600 mt-1">All data automatically saved to your browser • Refresh-proof</p>
          </div>
          <button 
            onClick={clearData} 
            className="bg-red-50 text-red-700 border border-red-200 px-5 py-3 rounded-xl font-medium hover:bg-red-100 transition-all flex items-center"
          >
            <span className="mr-2 text-xl">⚠️</span> Reset All Data
          </button>
        </header>

        {/* FORMS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          {/* SALES FORM */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-indigo-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-5 flex items-center">
              <span className="bg-indigo-100 text-indigo-800 rounded-full h-8 w-8 flex items-center justify-center mr-3 text-lg">1</span>
              Record New Sale
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Item</label>
                <select
                  value={newSale.item}
                  onChange={(e) => setNewSale({...newSale, item: e.target.value})}
                  className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-lg"
                >
                  {Object.entries(costPrices).map(([item, price]) => (
                    <option key={item} value={item}>
                      {item} • Cost: {formatCurrency(price)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={newSale.qty}
                    onChange={(e) => setNewSale({...newSale, qty: e.target.value})}
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sale Price (₦)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newSale.salePrice}
                    onChange={(e) => setNewSale({...newSale, salePrice: e.target.value})}
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-lg"
                  />
                </div>
              </div>
              <button
                onClick={addSale}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-xl text-lg transition duration-300 flex items-center justify-center shadow-md hover:shadow-lg"
              >
                <span className="mr-3 text-2xl">➕</span> Add Sale Transaction
              </button>
            </div>
          </div>

          {/* LOAN FORM */}
          <div className="bg-white rounded-2xl shadow-md p-6 border border-emerald-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-5 flex items-center">
              <span className="bg-emerald-100 text-emerald-800 rounded-full h-8 w-8 flex items-center justify-center mr-3 text-lg">2</span>
              Loan Management
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Person Name</label>
                <input
                  type="text"
                  value={newLoan.person}
                  onChange={(e) => setNewLoan({...newLoan, person: e.target.value})}
                  placeholder="Use 'Me' for your personal loans"
                  className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Type</label>
                  <select
                    value={newLoan.type}
                    onChange={(e) => setNewLoan({...newLoan, type: e.target.value})}
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                  >
                    <option value="loan">New Loan (They Borrowed)</option>
                    <option value="repayment">Repayment (They Paid Back)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₦)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newLoan.amount}
                    onChange={(e) => setNewLoan({...newLoan, amount: e.target.value})}
                    className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
                  />
                </div>
              </div>
              <button
                onClick={addLoanTransaction}
                className={`w-full font-bold py-4 px-6 rounded-xl text-lg transition duration-300 flex items-center justify-center shadow-md hover:shadow-lg ${
                  newLoan.type === 'loan' 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                <span className="mr-3 text-2xl">{newLoan.type === 'loan' ? '⬇️' : '⬆️'}</span>
                {newLoan.type === 'loan' ? 'Record New Loan' : 'Record Repayment'}
              </button>
              <div className="bg-amber-50 border-l-4 border-amber-400 p-3 rounded-r-xl">
                <p className="text-sm text-amber-800">
                  <span className="font-bold">Important:</span> Loans taken by "Me" will be automatically deducted from your commission share. Other loans are tracked as business liabilities.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-indigo-500 text-center">
            <h3 className="text-lg font-bold text-gray-700 mb-2">Total Shop Profit</h3>
            <p className="text-3xl font-extrabold text-indigo-700">{formatCurrency(totalProfit)}</p>
            <p className="mt-2 text-sm text-gray-500">From all sales transactions</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-emerald-500 text-center">
            <h3 className="text-lg font-bold text-gray-700 mb-2">My Share (Before Deductions)</h3>
            <p className="text-3xl font-extrabold text-emerald-700">{formatCurrency(myShareBeforeDeduction)}</p>
            <p className="mt-2 text-sm text-gray-500">50% of total profit</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-amber-500 text-center">
            <h3 className="text-lg font-bold text-gray-700 mb-2">Final Commission</h3>
            <p className={`text-3xl font-extrabold ${
              myShareAfterDeduction >= 0 ? 'text-amber-700' : 'text-red-600'
            }`}>
              {myShareAfterDeduction >= 0 
                ? formatCurrency(myShareAfterDeduction) 
                : `-${formatCurrency(Math.abs(myShareAfterDeduction))}`}
            </p>
            {accountantLoanBalance > 0 && (
              <p className="mt-1 text-sm text-amber-800 font-medium">
                Deducted ₦{accountantLoanBalance.toLocaleString()} in loans
              </p>
            )}
            <p className="mt-1 text-sm text-gray-500">
              {myShareAfterDeduction >= 0 
                ? "After loan deductions" 
                : "⚠️ Loans exceed commission"}
            </p>
          </div>
        </div>

        {/* DATA TABLES */}
        <div className="space-y-10">
          {/* SALES TRANSACTIONS TABLE */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
            <div className="px-6 py-4 bg-indigo-50 border-b border-indigo-100 flex flex-col md:flex-row md:items-center md:justify-between">
              <h2 className="text-xl font-bold text-gray-900">Sales Transactions</h2>
              <p className="text-sm text-indigo-700 mt-2 md:mt-0">Click ✕ to delete or correct entries</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-indigo-600">
                  <tr>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Date</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Item</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Qty</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Sale Price</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Profit/Unit</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Total Profit</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {salesDetails.map((sale, index) => (
                    <tr 
                      key={sale.id} 
                      className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-indigo-50 transition-colors`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm text-gray-500">{formatDate(sale.timestamp)}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm font-medium text-gray-900">{sale.item}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm text-gray-900">{sale.qty}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm text-gray-900">{formatCurrency(sale.salePrice)}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm text-green-600 font-semibold">
                        {formatCurrency(sale.profitPerUnit)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm text-green-700 font-bold">
                        {formatCurrency(sale.totalProfit)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          onClick={() => deleteSale(sale.id)}
                          className="text-red-500 hover:text-red-700 text-xl font-bold transition-colors"
                          title="Delete transaction"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan="6" className="px-4 py-3.5 text-right text-lg font-bold text-gray-900 border-t border-gray-200">
                      Total Sales Profit:
                    </td>
                    <td className="px-4 py-3.5 text-lg font-extrabold text-green-700 border-t border-gray-200">
                      {formatCurrency(totalProfit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            {salesDetails.length === 0 && (
              <div className="text-center py-12 bg-gray-50">
                <div className="text-5xl mb-4">📦</div>
                <p className="text-gray-500 italic text-lg">No sales transactions recorded yet</p>
                <p className="text-gray-400 mt-2">Use the form above to add your first sale</p>
              </div>
            )}
          </div>

          {/* LOAN TRANSACTIONS TABLE */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
            <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-100 flex flex-col md:flex-row md:items-center md:justify-between">
              <h2 className="text-xl font-bold text-gray-900">Loan Transactions History</h2>
              <p className="text-sm text-emerald-700 mt-2 md:mt-0">Complete record of all loans and repayments</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-emerald-600">
                  <tr>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Date</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Person</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Amount</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loans.map((loan, index) => (
                    <tr 
                      key={loan.id} 
                      className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-emerald-50 transition-colors`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm text-gray-500">{formatDate(loan.timestamp)}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm font-medium text-gray-900">
                        {loan.person}
                        {loan.person.toLowerCase() === 'me' && (
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            Accountant
                          </span>
                        )}
                      </td>
                      <td className={`px-4 py-3.5 whitespace-nowrap text-sm font-semibold ${
                        loan.type === 'loan' ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {loan.type === 'loan' ? 'Loan Taken' : 'Repayment'}
                      </td>
                      <td className={`px-4 py-3.5 whitespace-nowrap text-sm font-bold ${
                        loan.type === 'loan' ? 'text-red-700' : 'text-green-700'
                      }`}>
                        {loan.type === 'loan' ? formatCurrency(loan.amount) : `-${formatCurrency(loan.amount)}`}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          onClick={() => deleteLoan(loan.id)}
                          className="text-red-500 hover:text-red-700 text-xl font-bold transition-colors"
                          title="Delete transaction"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {loans.length === 0 && (
              <div className="text-center py-12 bg-gray-50">
                <div className="text-5xl mb-4">📝</div>
                <p className="text-gray-500 italic text-lg">No loan transactions recorded yet</p>
                <p className="text-gray-400 mt-2">Use the loan form to record borrowings or repayments</p>
              </div>
            )}
          </div>

          {/* LOAN LEDGER SUMMARY */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
            <div className="px-6 py-4 bg-amber-50 border-b border-amber-100">
              <h2 className="text-xl font-bold text-gray-900">Loan Ledger Summary</h2>
              <p className="text-sm text-amber-700 mt-1">Running balance for all borrowers</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-amber-600">
                  <tr>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Person</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Total Loaned</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Total Repaid</th>
                    <th className="px-4 py-3.5 text-left text-xs font-medium text-white uppercase tracking-wider">Remaining Balance</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loanLedger.map((entry, index) => (
                    <tr 
                      key={entry.person} 
                      className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-amber-50 transition-colors`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm font-medium text-gray-900">
                        {entry.person}
                        {entry.person.toLowerCase() === 'me' && (
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            Accountant
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm text-red-600 font-semibold">
                        {formatCurrency(entry.totalLoaned)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-sm text-green-600 font-semibold">
                        {formatCurrency(entry.totalRepaid)}
                      </td>
                      <td className={`px-4 py-3.5 whitespace-nowrap text-sm font-bold ${
                        entry.remainingBalance > 0 ? 'text-red-700' : 'text-green-700'
                      }`}>
                        {entry.remainingBalance >= 0 
                          ? formatCurrency(entry.remainingBalance) 
                          : `-${formatCurrency(Math.abs(entry.remainingBalance))}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {loanLedger.length === 0 && (
              <div className="text-center py-8 bg-gray-50">
                <p className="text-gray-500 italic">No loan records to display</p>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-12 bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Financial Summary</h3>
            <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div>
                  <h4 className="font-bold text-blue-900 mb-2">Profit Distribution</h4>
                  <ul className="space-y-1.5 text-gray-700">
                    <li>• Total profit is split equally: 50% to accountant, 50% to business savings</li>
                    <li>• Only loans taken by "Me" are deducted from the accountant's share</li>
                    <li>• Loans from others are business liabilities, not profit deductions</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 mb-2">Data Management</h4>
                  <ul className="space-y-1.5 text-gray-700">
                    <li>• All data is automatically saved to your browser</li>
                    <li>• Use ✕ buttons to correct mistakes in transactions</li>
                    <li>• "Reset All Data" clears everything for new periods</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 mb-2">Cost Reference</h4>
                  <ul className="space-y-1 text-gray-700">
                    {Object.entries(costPrices).map(([item, price]) => (
                      <li key={item} className="flex justify-between">
                        <span className="font-medium">{item}:</span>
                        <span>{formatCurrency(price)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500 border-t pt-6">
          <p>Shop Financial Tracker Pro • Running Balance System</p>
          <p>Report Generated: {new Date().toLocaleDateString('en-NG', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}</p>
          <p className="mt-1 font-medium text-indigo-700">Data automatically saved to your browser's localStorage</p>
        </div>
      </div>
    </div>
  );
};

export default App;
```

