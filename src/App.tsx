import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  PiggyBank, 
  Receipt, 
  HandCoins, 
  Calendar as CalendarIcon, 
  StickyNote, 
  Plus, 
  User as UserIcon,
  TrendingUp,
  TrendingDown,
  Wallet,
  ChevronRight,
  Bell,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Pin,
  PinOff
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { cn } from './lib/utils';
import { 
  User, Income, Expense, Budget, LentRecord, Note, CalendarEvent, DashboardData 
} from './types';

// --- Components ---

const BottomNav = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (tab: string) => void }) => {
  const tabs = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
    { id: 'budgets', icon: PiggyBank, label: 'Budget' },
    { id: 'expenses', icon: Receipt, label: 'Spend' },
    { id: 'lent', icon: HandCoins, label: 'Lent' },
    { id: 'calendar', icon: CalendarIcon, label: 'Work' },
    { id: 'notes', icon: StickyNote, label: 'Notes' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/20 px-8 pb-safe pt-4 flex justify-between items-center z-50 rounded-t-[3rem] shadow-2xl">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          aria-label={tab.label}
          className={cn(
            "flex flex-col items-center p-2 transition-all duration-500 relative group",
            activeTab === tab.id ? "text-teal-600" : "text-slate-400 hover:text-slate-600"
          )}
        >
          {activeTab === tab.id && (
            <motion.div 
              layoutId="nav-glow"
              className="absolute -top-4 w-12 h-1 bg-teal-600 rounded-full blur-[1px]"
            />
          )}
          <div className={cn(
            "p-3 rounded-2xl transition-all duration-300",
            activeTab === tab.id ? "bg-teal-50 scale-110 shadow-soft" : "group-hover:bg-slate-50"
          )}>
            <tab.icon size={24} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
          </div>
        </button>
      ))}
    </nav>
  );
};

const Card = ({ children, className, ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
  <div className={cn("surface-card p-6", className)} {...props}>
    {children}
  </div>
);

const FAB = ({ onClick }: { onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="fixed bottom-28 right-6 w-12 h-12 bg-slate-900 text-white rounded-2xl shadow-2xl shadow-slate-400/20 flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-40 group overflow-hidden"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-teal-500 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <Plus size={24} className="relative z-10" />
  </button>
);

// --- Forms ---

const AddExpenseForm = ({ onAdd, onCancel, budgets }: { onAdd: (data: any) => void, onCancel: () => void, budgets: Budget[] }) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentType, setPaymentType] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [selectedBudget, setSelectedBudget] = useState('');

  const categories = ['Food', 'Transport', 'Bills', 'Rent', 'Utilities', 'Entertainment', 'Others'];
  const paymentTypes = ['Cash', 'Bank', 'E-wallet'];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Add Expense</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Transaction Details</p>
      </div>
      
      <div className="space-y-5">
        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Amount</label>
          <div className="flex items-center bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all">
            <span className="text-2xl font-bold text-slate-400 mr-1">₱</span>
            <input 
              type="number" 
              value={amount} 
              onChange={e => setAmount(e.target.value)} 
              className="w-full bg-transparent border-none p-0 text-2xl font-bold text-slate-900 focus:ring-0 placeholder:text-slate-200" 
              placeholder="0.00" 
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Category</label>
            <select 
              value={category} 
              onChange={e => setCategory(e.target.value)} 
              className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20 appearance-none"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="relative">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Date</label>
            <input 
              type="date" 
              value={date} 
              onChange={e => setDate(e.target.value)} 
              className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20" 
            />
          </div>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Payment Method</label>
          <div className="flex gap-2 pt-10 pb-2 px-1 overflow-x-auto no-scrollbar">
            {paymentTypes.map(pt => (
              <button 
                key={pt} 
                onClick={() => setPaymentType(pt)} 
                className={cn(
                  "flex-1 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border whitespace-nowrap",
                  paymentType === pt ? "bg-slate-900 text-white border-slate-900 shadow-lg" : "bg-white text-slate-400 border-slate-100 hover:bg-slate-50"
                )}
              >
                {pt}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Add to Budget (Optional)</label>
          <select 
            value={selectedBudget} 
            onChange={e => setSelectedBudget(e.target.value)} 
            className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20 appearance-none"
          >
            <option value="">No deduction</option>
            {budgets.map(s => <option key={s.id} value={s.id}>{s.budget_name} (₱{(s.available_amount || (s.budget_limit - (s.spent_amount || 0)) || 0).toLocaleString()} available)</option>)}
          </select>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Notes</label>
          <textarea 
            value={notes} 
            onChange={e => setNotes(e.target.value)} 
            className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500/20 placeholder:text-slate-300" 
            placeholder="What was this for?" 
            rows={2} 
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button onClick={onCancel} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-colors">Cancel</button>
        <button 
          onClick={() => {
            if (!amount) return alert('Please enter an amount');
            onAdd({ 
              amount: parseFloat(amount), 
              category, 
              date, 
              payment_type: paymentType, 
              notes,
              savings_id: selectedBudget ? parseInt(selectedBudget) : undefined
            });
          }} 
          className="flex-1 py-4 bg-teal-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-teal-100 hover:bg-teal-700 transition-colors"
        >
          Save Expense
        </button>
      </div>
    </div>
  );
};

const AddIncomeForm = ({ onAdd, onCancel }: { onAdd: (data: any) => void, onCancel: () => void }) => {
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Add Income</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Earnings Details</p>
      </div>

      <div className="space-y-5">
        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Amount</label>
          <div className="flex items-center bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all">
            <span className="text-2xl font-bold text-slate-400 mr-1">₱</span>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-transparent border-none p-0 text-2xl font-bold text-slate-900 focus:ring-0 placeholder:text-slate-200" placeholder="0.00" />
          </div>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Source</label>
          <input type="text" value={source} onChange={e => setSource(e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20 placeholder:text-slate-300" placeholder="Salary, Freelance, etc." />
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20" />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button onClick={onCancel} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-colors">Cancel</button>
        <button 
          onClick={() => {
            if (!amount || !source) return alert('Please fill all fields');
            onAdd({ amount: parseFloat(amount), source, date });
          }} 
          className="flex-1 py-4 bg-teal-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-teal-100 hover:bg-teal-700 transition-colors"
        >
          Save Income
        </button>
      </div>
    </div>
  );
};

const AddBudgetForm = ({ onAdd, onCancel }: { onAdd: (data: any) => void, onCancel: () => void }) => {
  const [name, setName] = useState('');
  const [availableAmount, setAvailableAmount] = useState('');
  const [category, setCategory] = useState('Salary');

  const categories = ['Salary', 'Others'];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">New Budget</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Spending Limit</p>
      </div>

      <div className="space-y-5">
        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Budget Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20 placeholder:text-slate-300" placeholder="Monthly Food Budget" />
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Available Amount</label>
          <div className="flex items-center bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all">
            <span className="text-2xl font-bold text-slate-400 mr-1">₱</span>
            <input type="number" value={availableAmount} onChange={e => setAvailableAmount(e.target.value)} className="w-full bg-transparent border-none p-0 text-2xl font-bold text-slate-900 focus:ring-0 placeholder:text-slate-200" placeholder="10000.00" />
          </div>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Category</label>
          <select 
            value={category} 
            onChange={e => setCategory(e.target.value)} 
            className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20 appearance-none"
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button onClick={onCancel} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-colors">Cancel</button>
        <button 
          onClick={() => {
            if (!name || !availableAmount || !category) return alert('Please fill all fields');
            onAdd({ budget_name: name, available_amount: parseFloat(availableAmount), category });
          }} 
          className="flex-1 py-4 bg-teal-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-teal-100 hover:bg-teal-700 transition-colors"
        >
          Create Budget
        </button>
      </div>
    </div>
  );
};


const AddLentRecordForm = ({ onAdd, onCancel }: { onAdd: (data: any) => void, onCancel: () => void }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Lend Money</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Loan Details</p>
      </div>

      <div className="space-y-5">
        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Borrower Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20 placeholder:text-slate-300" placeholder="Who are you lending to?" />
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Amount</label>
          <div className="flex items-center bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all">
            <span className="text-2xl font-bold text-slate-400 mr-1">₱</span>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-transparent border-none p-0 text-2xl font-bold text-slate-900 focus:ring-0 placeholder:text-slate-200" placeholder="0.00" />
          </div>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Due Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20" />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button onClick={onCancel} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-colors">Cancel</button>
        <button 
          onClick={() => {
            if (!name || !amount || !date) return alert('Please fill all fields');
            onAdd({ borrower_name: name, amount: parseFloat(amount), due_date: date });
          }} 
          className="flex-1 py-4 bg-teal-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-teal-100 hover:bg-teal-700 transition-colors"
        >
          Lend Money
        </button>
      </div>
    </div>
  );
};

const AddNoteForm = ({ onAdd, onCancel }: { onAdd: (data: any) => void, onCancel: () => void }) => {
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('Finance');
  const tags = ['Finance', 'Reminder', 'Work', 'Personal'];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">New Note</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Capture Thoughts</p>
      </div>

      <div className="space-y-5">
        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Category</label>
          <div className="flex gap-2 pt-10 pb-2 px-1 overflow-x-auto no-scrollbar">
            {tags.map(t => (
              <button 
                key={t} 
                onClick={() => setTag(t)} 
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border whitespace-nowrap",
                  tag === t ? "bg-slate-900 text-white border-slate-900 shadow-lg" : "bg-white text-slate-400 border-slate-100 hover:bg-slate-50"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Content</label>
          <textarea 
            value={content} 
            onChange={e => setContent(e.target.value)} 
            className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-teal-500/20 placeholder:text-slate-300" 
            placeholder="Write something down..." 
            rows={6} 
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button onClick={onCancel} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-colors">Cancel</button>
        <button 
          onClick={() => {
            if (!content) return alert('Please enter some content');
            onAdd({ content, tag });
          }} 
          className="flex-1 py-4 bg-teal-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-teal-100 hover:bg-teal-700 transition-colors"
        >
          Save Note
        </button>
      </div>
    </div>
  );
};

const AddCalendarEventForm = ({ onAdd, onCancel }: { onAdd: (data: any) => void, onCancel: () => void }) => {
  const [type, setType] = useState('Onsite');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const types = ['Onsite', 'WFH', 'Holiday', 'Deadline', 'Meeting'];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Work Event</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Schedule Update</p>
      </div>

      <div className="space-y-5">
        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Event Type</label>
          <div className="flex gap-2 pt-10 pb-2 px-1 overflow-x-auto no-scrollbar">
            {types.map(t => (
              <button 
                key={t} 
                onClick={() => setType(t)} 
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border whitespace-nowrap",
                  type === t ? "bg-slate-900 text-white border-slate-900 shadow-lg" : "bg-white text-slate-400 border-slate-100 hover:bg-slate-50"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Date</label>
          <input 
            type="date" 
            value={date} 
            onChange={e => setDate(e.target.value)} 
            className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20" 
          />
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute left-4 top-3">Description</label>
          <input 
            type="text" 
            value={description} 
            onChange={e => setDescription(e.target.value)} 
            className="w-full bg-slate-50 rounded-2xl border border-slate-100 px-4 pt-10 pb-4 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-teal-500/20 placeholder:text-slate-300" 
            placeholder="Event details..." 
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button onClick={onCancel} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-colors">Cancel</button>
        <button 
          onClick={() => {
            if (!date) return alert('Please select a date');
            onAdd({ event_type: type, date, description });
          }} 
          className="flex-1 py-4 bg-teal-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-teal-100 hover:bg-teal-700 transition-colors"
        >
          Add Event
        </button>
      </div>
    </div>
  );
};


// --- Views ---

const DashboardView = ({ data, user, incomes, onDeleteIncome }: { data: DashboardData | null, user: User, incomes: Income[], onDeleteIncome: (id: number) => void }) => {
  if (!data) return <div className="p-8 text-center text-slate-500 font-mono">INITIALIZING SYSTEM...</div>;

  const remainingBalance = data.totalIncome - data.totalExpenses;

  const COLORS = ['#0d9488', '#0891b2', '#0284c7', '#2563eb', '#4f46e5', '#7c3aed'];

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  return (
    <div className="space-y-8 pb-32">
      <header className="flex justify-between items-center px-1">
        <div>
          <p className="text-teal-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">System Active</p>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Hello, {user.name}</h1>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsNotificationsOpen(true)}
            className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-slate-600 shadow-soft hover:scale-105 transition-all"
          >
            <Bell size={20} />
          </button>
        </div>
      </header>

      {isNotificationsOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[70] p-6">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Card className="w-full max-w-xs space-y-4 border-none shadow-2xl relative p-8">
              <button 
                onClick={() => setIsNotificationsOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 p-2 rounded-full hover:bg-slate-50"
              >
                <X size={20} />
              </button>
              <h3 className="font-bold text-xl text-slate-900 tracking-tight">Notifications</h3>
              <div className="space-y-3">
                <div className="p-4 bg-teal-50 rounded-2xl border border-teal-100">
                  <p className="text-xs font-bold text-teal-700 uppercase tracking-widest">System Ready</p>
                  <p className="text-xs text-teal-600 mt-2 leading-relaxed">Savify is now tracking your finances in real-time with encrypted security.</p>
                </div>
              </div>
              <button 
                onClick={() => setIsNotificationsOpen(false)}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-lg shadow-slate-200"
              >
                Dismiss
              </button>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Main Balance Card */}
      <Card className="bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden group p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-teal-500/20 transition-all duration-700" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl -ml-24 -mb-24 group-hover:bg-cyan-500/10 transition-all duration-700" />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">Available Balance</p>
              <h2 className={`text-5xl font-bold mt-2 tracking-tighter ${remainingBalance >= 0 ? 'text-white' : 'text-rose-400'}`}>
                ₱{remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h2>
              <div className="flex items-center gap-2 mt-3">
                <div className={`w-2 h-2 rounded-full ${remainingBalance >= 0 ? 'bg-teal-400' : 'bg-rose-400'}`} />
                <span className={`text-xs font-medium ${remainingBalance >= 0 ? 'text-teal-400' : 'text-rose-400'}`}>
                  {remainingBalance >= 0 ? 'Positive Balance' : 'Negative Balance'}
                </span>
              </div>
            </div>
            <div className="w-12 h-12 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center">
              <Wallet size={24} className={remainingBalance >= 0 ? 'text-teal-400' : 'text-rose-400'} />
            </div>
          </div>
          
          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
              <div className="flex items-center gap-2 text-teal-400 text-[10px] font-bold uppercase tracking-wider mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                <span>Total Income</span>
              </div>
              <p className="font-bold text-2xl tracking-tight text-teal-300">₱{data.totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-colors">
              <div className="flex items-center gap-2 text-rose-400 text-[10px] font-bold uppercase tracking-wider mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span>Total Expenses</span>
              </div>
              <p className="font-bold text-2xl tracking-tight text-rose-300">₱{data.totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-3">
              <PiggyBank size={14} className="text-teal-600" />
              <span>Budget Spending</span>
            </div>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">₱{data.totalBudgets.toLocaleString()}</p>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1 uppercase">
              <span>Total Spent</span>
              <span>This Month</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                className="bg-teal-600 h-full rounded-full"
              />
            </div>
          </div>
        </Card>
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-3">
              <HandCoins size={14} className="text-cyan-600" />
              <span>Lent</span>
            </div>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">₱{data.totalLent.toLocaleString()}</p>
          </div>
          <div className="mt-4 p-2 bg-cyan-50 rounded-xl">
            <p className="text-[10px] text-cyan-700 font-bold uppercase text-center">Outstanding</p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <Card className="overflow-hidden">
        <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
          <div className="w-1 h-4 bg-teal-600 rounded-full" />
          Expense Categories
        </h3>
        <div className="h-64 relative">
          {data.categoryBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="total"
                  nameKey="category"
                  stroke="none"
                >
                  {data.categoryBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 text-sm font-medium italic">
              No data for this month
            </div>
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total</span>
            <span className="text-xl font-bold text-slate-900">₱{data.totalExpenses.toLocaleString()}</span>
          </div>
        </div>
      </Card>

      {/* Work Summary */}
      <Card>
        <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
          <div className="w-1 h-4 bg-blue-600 rounded-full" />
          Work Mode
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {['Onsite', 'WFH', 'Holiday'].map((type) => {
            const count = data.calendarSummary.find(s => s.event_type === type)?.count || 0;
            const color = type === 'Onsite' ? 'blue' : type === 'WFH' ? 'orange' : 'teal';
            return (
              <div key={type} className="text-center p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mb-1">{type}</p>
                <p className={cn(
                  "text-2xl font-bold tracking-tighter",
                  color === 'blue' ? "text-blue-600" : 
                  color === 'orange' ? "text-orange-600" : "text-teal-600"
                )}>{count}</p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Recent Income */}
      <Card>
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <div className="w-1 h-4 bg-emerald-600 rounded-full" />
            Recent Income
          </h3>
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('open-form', { detail: 'income' }))}
            className="text-[10px] font-bold text-teal-600 uppercase tracking-widest hover:text-teal-700"
          >
            Add New
          </button>
        </div>
        {incomes.length === 0 ? (
          <p className="text-center py-4 text-slate-400 text-xs italic">No income records yet</p>
        ) : (
          <div className="space-y-3">
            {incomes.slice(0, 5).map((income) => (
              <div key={income.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group">
                <div>
                  <p className="text-sm font-bold text-slate-900">{income.source}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{format(parseISO(income.date), 'MMM dd, yyyy')}</p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-bold text-teal-600">₱{income.amount.toLocaleString()}</p>
                  <button 
                    onClick={() => onDeleteIncome(income.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-500 transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

const ExpensesView = ({ expenses, onDelete }: { expenses: Expense[], onDelete: (id: number) => void }) => {
  const [filter, setFilter] = useState('All');
  const categories = ['All', 'Food', 'Transport', 'Bills', 'Rent', 'Utilities', 'Entertainment', 'Others'];

  const filteredExpenses = filter === 'All' 
    ? expenses 
    : expenses.filter(e => e.category === filter);

  return (
    <div className="space-y-8 pb-32">
      <header className="flex justify-between items-end px-1">
        <div>
          <p className="text-teal-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Financial Log</p>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Expenses</h1>
        </div>
        <div className="relative">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="appearance-none text-[10px] font-bold uppercase tracking-widest text-slate-500 bg-white border border-slate-200 rounded-xl px-4 py-2.5 pr-10 focus:ring-2 focus:ring-teal-500/20 transition-all shadow-soft"
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
        </div>
      </header>

      {filteredExpenses.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-slate-300">
            <Receipt size={36} />
          </div>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">No transactions found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredExpenses.map((expense) => (
            <Card key={expense.id} className="flex items-center justify-between group p-5 hover:border-teal-200/50">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-600 group-hover:bg-teal-50 group-hover:text-teal-600 transition-all duration-500">
                  <Receipt size={24} />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-base tracking-tight">{expense.category}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] mt-0.5">{format(parseISO(expense.date), 'MMM dd, yyyy')}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-rose-600 text-lg tracking-tighter">-₱{expense.amount.toLocaleString()}</p>
                  <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-0.5">{expense.payment_type}</p>
                </div>
                <button 
                  onClick={() => onDelete(expense.id)}
                  className="p-2.5 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <X size={20} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const BudgetView = ({ budgets, onDelete, onAddContribution }: { budgets: Budget[], onDelete: (id: number) => void, onAddContribution: (id: number, amount: number) => void }) => {
  return (
    <div className="space-y-8 pb-32">
      <header className="px-1">
        <p className="text-teal-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Spending Control</p>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Budgets</h1>
      </header>

      {budgets.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-slate-300">
            <PiggyBank size={36} />
          </div>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">No budgets set yet</p>
        </div>
      ) : (
        <div className="space-y-6">
          {budgets.map((budget) => {
            // Handle both old and new budget structures for backward compatibility
            const availableAmount = budget.available_amount || (budget.budget_limit - (budget.spent_amount || 0)) || 0;
            
            return (
              <Card key={budget.id} className="space-y-6 group relative overflow-hidden p-8">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-teal-500" />
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-xl text-slate-900 tracking-tight">{budget.budget_name}</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mt-1">{budget.category}</p>
                  </div>
                  <button 
                    onClick={() => onDelete(budget.id)}
                    className="p-2.5 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <p className="text-3xl font-bold text-slate-900 tracking-tighter">₱{availableAmount.toLocaleString()}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pb-1">Available Balance</p>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: availableAmount > 0 ? '100%' : '0%' }}
                      className={`h-full rounded-full shadow-[0_0_10px_rgba(20,184,166,0.3)] ${availableAmount > 0 ? 'bg-gradient-to-r from-teal-500 to-cyan-500' : 'bg-gradient-to-r from-rose-500 to-red-500'}`}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                    <span className={availableAmount > 0 ? 'text-teal-600' : 'text-rose-600'}>
                      {availableAmount > 0 ? 'Funds Available' : 'No Funds Remaining'}
                    </span>
                    <span className="text-slate-400">Ready to Spend</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

const LentView = ({ records, onPayment, onDelete }: { records: LentRecord[], onPayment: (id: number, amount: number) => void, onDelete: (id: number) => void }) => {
  return (
    <div className="space-y-8 pb-32">
      <header className="px-1">
        <p className="text-teal-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Credit Tracking</p>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Money Lent</h1>
      </header>

      {records.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-slate-300">
            <HandCoins size={36} />
          </div>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">No active records</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((record) => (
            <Card key={record.id} className="flex items-center justify-between group p-5 hover:border-cyan-200/50">
              <div className="flex items-center gap-5">
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500",
                  record.status === 'Paid' ? "bg-teal-50 text-teal-600" : "bg-cyan-50 text-cyan-600"
                )}>
                  {record.status === 'Paid' ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-base tracking-tight">{record.borrower_name}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] mt-0.5">Due: {format(parseISO(record.due_date), 'MMM dd, yyyy')}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-slate-900 text-lg tracking-tighter">₱{record.amount.toLocaleString()}</p>
                  <span className={cn(
                    "text-[9px] px-2.5 py-1 rounded-lg font-bold uppercase tracking-widest mt-1 inline-block",
                    record.status === 'Paid' ? "bg-teal-100 text-teal-700" : 
                    record.status === 'Overdue' ? "bg-rose-100 text-rose-700" : "bg-cyan-100 text-cyan-700"
                  )}>
                    {record.status}
                  </span>
                  {record.status !== 'Paid' && (
                    <button 
                      onClick={() => {
                        const amount = prompt("Enter payment amount:");
                        if (amount) onPayment(record.id, parseFloat(amount));
                      }}
                      className="block mt-2 text-[10px] text-teal-600 font-bold uppercase tracking-widest hover:text-teal-700 transition-colors"
                    >
                      Pay Now
                    </button>
                  )}
                </div>
                <button 
                  onClick={() => onDelete(record.id)}
                  className="p-2.5 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <X size={20} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const CalendarView = ({ events, onDelete }: { events: CalendarEvent[], onDelete: (id: number) => void }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const eventsOnSelectedDate = events.filter(e => isSameDay(parseISO(e.date), selectedDate));

  return (
    <div className="space-y-8 pb-32">
      <header className="px-1">
        <p className="text-teal-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Schedule</p>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Financial Calendar</h1>
      </header>

      <Card className="p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="font-bold text-xl text-slate-900 tracking-tight">{format(currentDate, 'MMMM yyyy')}</h2>
          <div className="flex gap-2">
            <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors text-slate-400">
              <ChevronRight size={20} className="rotate-180" />
            </button>
            <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors text-slate-400">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-4">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
            <div key={d} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: monthStart.getDay() }).map((_, i) => (
            <div key={`pad-${i}`} className="aspect-square"></div>
          ))}
          {days.map(day => {
            const hasEvent = events.some(e => isSameDay(parseISO(e.date), day));
            const isSelected = isSameDay(day, selectedDate);
            return (
              <button
                key={day.toString()}
                onClick={() => setSelectedDate(day)}
                className={cn(
                  "aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all duration-300",
                  isSelected ? "bg-slate-900 text-white shadow-lg shadow-slate-200" : "hover:bg-slate-50 text-slate-600",
                  !isSelected && hasEvent && "bg-teal-50 text-teal-700"
                )}
              >
                <span className="text-sm font-bold">{format(day, 'd')}</span>
                {hasEvent && !isSelected && <div className="absolute bottom-2 w-1 h-1 bg-teal-500 rounded-full" />}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="space-y-4">
        <h3 className="font-bold text-slate-400 text-[10px] uppercase tracking-[0.2em] px-1">Events for {format(selectedDate, 'MMM dd')}</h3>
        {eventsOnSelectedDate.length === 0 ? (
          <p className="text-slate-400 text-sm italic px-1">No events scheduled</p>
        ) : (
          eventsOnSelectedDate.map(event => (
            <Card key={event.id} className="flex items-center justify-between group p-5 hover:border-teal-200/50">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center">
                  <CalendarIcon size={20} />
                </div>
                <div>
                  <p className="font-bold text-slate-900 tracking-tight">{event.description}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{event.event_type}</p>
                </div>
              </div>
              <button 
                onClick={() => onDelete(event.id)}
                className="p-2.5 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

const NotesView = ({ notes, onPin, onDelete }: { notes: Note[], onPin: (id: number) => void, onDelete: (id: number) => void }) => {
  const sortedNotes = [...notes].sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0));

  return (
    <div className="space-y-8 pb-32">
      <header className="px-1">
        <p className="text-teal-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Knowledge Base</p>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Financial Notes</h1>
      </header>

      {notes.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-slate-300">
            <StickyNote size={36} />
          </div>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">No notes saved</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {sortedNotes.map((note) => (
            <Card key={note.id} className={cn(
              "space-y-4 relative group p-8",
              note.is_pinned && "border-teal-200/50 bg-teal-50/30"
            )}>
              <div className="flex justify-between items-start">
                <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold uppercase tracking-widest">
                  {note.tag}
                </span>
                <div className="flex gap-2">
                  <button onClick={() => onPin(note.id)} className={cn("p-2.5 rounded-xl transition-all", note.is_pinned ? "text-teal-600 bg-teal-100/50" : "text-slate-300 hover:text-slate-600 hover:bg-slate-50")}>
                    {note.is_pinned ? <PinOff size={20} /> : <Pin size={20} />}
                  </button>
                  <button onClick={() => onDelete(note.id)} className="p-2.5 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                    <X size={20} />
                  </button>
                </div>
              </div>
              <p className="text-base text-slate-700 whitespace-pre-wrap leading-relaxed font-medium">{note.content}</p>
              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{format(parseISO(note.created_at), 'MMM dd, yyyy')}</p>
                {note.is_pinned && <div className="flex items-center gap-1.5 text-teal-600 text-[10px] font-bold uppercase tracking-widest">
                  <Pin size={10} />
                  <span>Pinned</span>
                </div>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// --- Auth ---

const AuthView = ({ onAuth }: { onAuth: (token: string, user: User) => void }) => {
  const [pin, setPin] = useState('');
  const [isSet, setIsSet] = useState<boolean | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/auth/status')
      .then(res => res.json())
      .then(data => setIsSet(data.isSet));
  }, []);

  const handleNumberClick = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 4) {
        submitPin(newPin);
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

  const submitPin = async (finalPin: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: finalPin })
    });
    
    const data = await res.json();
    if (data.token) {
      onAuth(data.token, data.user);
    } else {
      setError('Invalid PIN');
      setPin('');
    }
  };

  if (isSet === null) return null;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-teal-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-sm space-y-12 relative z-10">
        <div className="text-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-teal-500/20 mb-8"
          >
            <Wallet className="text-white" size={48} />
          </motion.div>
          <h1 className="text-4xl font-bold text-white tracking-tighter">Savify</h1>
          <p className="text-slate-400 mt-3 font-medium">
            {isSet ? 'Enter your security PIN' : 'Create your security PIN'}
          </p>
        </div>

        <div className="flex justify-center gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div 
              key={i}
              className={cn(
                "w-4 h-4 rounded-full border-2 transition-all duration-500",
                pin.length > i 
                  ? "bg-teal-400 border-teal-400 shadow-[0_0_15px_rgba(45,212,191,0.5)] scale-125" 
                  : "border-slate-800 bg-slate-900"
              )}
            />
          ))}
        </div>

        {error && (
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-rose-400 text-sm font-bold uppercase tracking-widest"
          >
            {error}
          </motion.p>
        )}

        <div className="grid grid-cols-3 gap-6 max-w-[300px] mx-auto">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleNumberClick(num.toString())}
              className="w-20 h-20 rounded-2xl bg-slate-900/50 border border-white/5 flex items-center justify-center text-3xl font-bold text-white hover:bg-slate-800 hover:border-white/10 active:scale-90 transition-all duration-200 backdrop-blur-sm"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleNumberClick('0')}
            className="w-20 h-20 rounded-2xl bg-slate-900/50 border border-white/5 flex items-center justify-center text-3xl font-bold text-white hover:bg-slate-800 hover:border-white/10 active:scale-90 transition-all duration-200 backdrop-blur-sm"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-slate-500 hover:text-white active:scale-90 transition-all duration-200"
          >
            <X size={32} />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('savify_token'));
  const [user, setUser] = useState<User | null>(JSON.parse(localStorage.getItem('savify_user') || 'null'));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [lent, setLent] = useState<LentRecord[]>([]);
  const [calendar, setCalendar] = useState<CalendarEvent[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<string | null>(null);

  const fetchData = async () => {
    if (!token) return;
    const headers = { 'Authorization': `Bearer ${token}` };
    
    try {
      const [dashRes, expRes, incRes, budRes, lentRes, calRes, noteRes] = await Promise.all([
        fetch('/api/dashboard', { headers }),
        fetch('/api/expenses', { headers }),
        fetch('/api/income', { headers }),
        fetch('/api/budgets', { headers }),
        fetch('/api/lent', { headers }),
        fetch('/api/calendar', { headers }),
        fetch('/api/notes', { headers }),
      ]);

      if (dashRes.status === 401 || dashRes.status === 403) {
        handleLogout();
        return;
      }

      setDashboardData(await dashRes.json());
      setExpenses(await expRes.json());
      setIncomes(await incRes.json());
      setBudgets(await budRes.json());
      setLent(await lentRes.json());
      setCalendar(await calRes.json());
      setNotes(await noteRes.json());
    } catch (e) {
      console.error("Fetch error", e);
    }
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const handleAuth = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('savify_token', newToken);
    localStorage.setItem('savify_user', JSON.stringify(newUser));
  };

  useEffect(() => {
    const handleOpenForm = (e: any) => {
      setActiveForm(e.detail);
      setIsAddModalOpen(true);
    };
    window.addEventListener('open-form', handleOpenForm);
    return () => window.removeEventListener('open-form', handleOpenForm);
  }, []);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('savify_token');
    localStorage.removeItem('savify_user');
  };

  const handleAddContribution = async (id: number, amount: number) => {
    const res = await fetch(`/api/budgets/${id}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount })
    });
    if (res.status === 401 || res.status === 403) return handleLogout();
    fetchData();
  };

  const handleLentPayment = async (id: number, amount: number) => {
    const res = await fetch(`/api/lent/${id}/payment`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, date: new Date().toISOString().split('T')[0] })
    });
    if (res.status === 401 || res.status === 403) return handleLogout();
    fetchData();
  };

  const handlePinNote = async (id: number) => {
    const res = await fetch(`/api/notes/${id}/pin`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.status === 401 || res.status === 403) return handleLogout();
    fetchData();
  };

  const handleDeleteNote = async (id: number) => {
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) return handleLogout();
      if (!res.ok) throw new Error('Failed to delete note');
      showToast('Note deleted');
      fetchData();
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleDeleteExpense = async (id: number) => {
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) return handleLogout();
      if (!res.ok) throw new Error('Failed to delete expense');
      showToast('Expense deleted');
      fetchData();
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleDeleteEvent = async (id: number) => {
    try {
      const res = await fetch(`/api/calendar/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) return handleLogout();
      if (!res.ok) throw new Error('Failed to delete event');
      showToast('Event deleted');
      fetchData();
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleDeleteBudgets = async (id: number) => {
    try {
      const res = await fetch(`/api/budgets/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) return handleLogout();
      if (!res.ok) throw new Error('Failed to delete budget');
      showToast('Budget deleted');
      fetchData();
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleDeleteLent = async (id: number) => {
    try {
      const res = await fetch(`/api/lent/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) return handleLogout();
      if (!res.ok) throw new Error('Failed to delete record');
      showToast('Record deleted');
      fetchData();
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleDeleteIncome = async (id: number) => {
    try {
      const res = await fetch(`/api/income/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) return handleLogout();
      if (!res.ok) throw new Error('Failed to delete income');
      showToast('Income deleted');
      fetchData();
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddRecord = async (endpoint: string, data: any) => {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (response.status === 401 || response.status === 403) {
        showToast('Session expired. Please login again.', 'error');
        handleLogout();
        return;
      }

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to save');
      }

      showToast('Record saved successfully!');
      fetchData();
      setActiveForm(null);
      setIsAddModalOpen(false);
    } catch (error: any) {
      showToast(error.message || 'Error saving record', 'error');
    }
  };

  if (!token || !user) {
    return <AuthView onAuth={handleAuth} />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-teal-100">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-xs"
          >
            <div className={cn(
              "px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border backdrop-blur-md",
              toast.type === 'success' ? "bg-teal-600/90 text-white border-teal-500" : "bg-rose-600/90 text-white border-rose-500"
            )}>
              {toast.type === 'success' ? <CheckCircle2 size={20} /> : <X size={20} />}
              <p className="text-sm font-bold">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-md mx-auto px-4 pt-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && <DashboardView data={dashboardData} user={user} incomes={incomes} onDeleteIncome={handleDeleteIncome} />}
            {activeTab === 'expenses' && <ExpensesView expenses={expenses} onDelete={handleDeleteExpense} />}
            {activeTab === 'budgets' && <BudgetView budgets={budgets} onDelete={handleDeleteBudgets} onAddContribution={handleAddContribution} />}
            {activeTab === 'lent' && <LentView records={lent} onPayment={handleLentPayment} onDelete={handleDeleteLent} />}
            {activeTab === 'calendar' && <CalendarView events={calendar} onDelete={handleDeleteEvent} />}
            {activeTab === 'notes' && <NotesView notes={notes} onPin={handlePinNote} onDelete={handleDeleteNote} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {activeTab !== 'dashboard' && (
        <FAB onClick={() => {
          const formMap: Record<string, string> = {
            'expenses': 'expense',
            'budgets': 'budget',
            'lent': 'lent',
            'calendar': 'event',
            'notes': 'note',
          };
          setActiveForm(formMap[activeTab] || 'expense');
          setIsAddModalOpen(true);
        }} />
      )}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Add Record Modal */}
      <AnimatePresence>
        {isAddModalOpen && activeForm && (
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6"
            onClick={() => {
              setIsAddModalOpen(false);
              setActiveForm(null);
            }}
          >
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bg-white w-full max-w-lg rounded-t-[40px] sm:rounded-[40px] shadow-2xl max-h-[90vh] overflow-hidden flex flex-col relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => {
                  setIsAddModalOpen(false);
                  setActiveForm(null);
                }}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all z-50"
              >
                <X size={24} />
              </button>

              <div className="overflow-y-auto p-8 pb-12 sm:pb-8 pt-12">
                {activeForm === 'expense' && <AddExpenseForm onAdd={(d) => handleAddRecord('/api/expenses', d)} onCancel={() => { setIsAddModalOpen(false); setActiveForm(null); }} budgets={budgets} />}
                {activeForm === 'income' && <AddIncomeForm onAdd={(d) => handleAddRecord('/api/income', d)} onCancel={() => { setIsAddModalOpen(false); setActiveForm(null); }} />}
                {activeForm === 'budget' && <AddBudgetForm onAdd={(d) => handleAddRecord('/api/budgets', d)} onCancel={() => { setIsAddModalOpen(false); setActiveForm(null); }} />}
                {activeForm === 'lent' && <AddLentRecordForm onAdd={(d) => handleAddRecord('/api/lent', d)} onCancel={() => { setIsAddModalOpen(false); setActiveForm(null); }} />}
                {activeForm === 'note' && <AddNoteForm onAdd={(d) => handleAddRecord('/api/notes', d)} onCancel={() => { setIsAddModalOpen(false); setActiveForm(null); }} />}
                {activeForm === 'event' && <AddCalendarEventForm onAdd={(d) => handleAddRecord('/api/calendar', d)} onCancel={() => { setIsAddModalOpen(false); setActiveForm(null); }} />}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
