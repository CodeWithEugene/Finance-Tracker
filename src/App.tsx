import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { Dashboard } from "./Dashboard";
import { useState } from "react";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4]">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-[#EAE7DC]">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-[#2D2E2E]">Personal Finance Tracker</h2>
          <SignOutButton />
        </div>
      </header>
      <main className="flex-1 px-4 py-8">
        <Content />
      </main>
      <Toaster position="top-right" />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const [showSignIn, setShowSignIn] = useState(false);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#BFCDB2] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Authenticated>
        <Dashboard />
      </Authenticated>
      <Unauthenticated>
        <div className="min-h-[80vh]">
          <div className="text-center mb-24">
            <h1 className="text-5xl md:text-6xl font-bold text-[#2D2E2E] mb-6 leading-tight">
              Smart Finance Tracking<br />for Modern Life
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
              Take control of your financial future with powerful expense tracking,
              intelligent budgeting, and automated savings goals.
            </p>
            <button
              onClick={() => setShowSignIn(true)}
              className="btn-primary"
            >
              Get Started
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-16">
            <div className="feature-card">
              <div className="h-12 w-12 rounded-xl bg-[#BFCDB2] bg-opacity-20 flex items-center justify-center mb-4 mx-auto">
                <svg className="w-6 h-6 text-[#2D2E2E]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Expense Tracking</h3>
              <p className="text-gray-600">Automatically categorize and track every transaction in real-time</p>
            </div>
            <div className="feature-card">
              <div className="h-12 w-12 rounded-xl bg-[#BFCDB2] bg-opacity-20 flex items-center justify-center mb-4 mx-auto">
                <svg className="w-6 h-6 text-[#2D2E2E]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Smart Budgeting</h3>
              <p className="text-gray-600">Set and manage budgets with intelligent insights and recommendations</p>
            </div>
            <div className="feature-card">
              <div className="h-12 w-12 rounded-xl bg-[#BFCDB2] bg-opacity-20 flex items-center justify-center mb-4 mx-auto">
                <svg className="w-6 h-6 text-[#2D2E2E]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Savings Goals</h3>
              <p className="text-gray-600">Track progress towards your financial goals with visual insights</p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-t from-[#F8F7F4] to-transparent h-40 -bottom-1"></div>
            <img 
              src="data:image/svg+xml,%3Csvg width='800' height='400' viewBox='0 0 800 400' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='800' height='400' fill='%23BFCDB2' fill-opacity='0.1'/%3E%3Cpath d='M0 300 C200 200 600 400 800 250 L800 400 L0 400 Z' fill='%23D4B88E' fill-opacity='0.1'/%3E%3Cpath d='M0 350 C200 250 600 450 800 300 L800 400 L0 400 Z' fill='%23BFCDB2' fill-opacity='0.1'/%3E%3C/svg%3E"
              alt="App preview"
              className="rounded-xl shadow-lg mx-auto max-w-4xl w-full"
            />
          </div>

          {/* Modal */}
          {showSignIn && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4 relative">
                <button
                  onClick={() => setShowSignIn(false)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <h2 className="text-2xl font-bold mb-6 text-[#2D2E2E]">Start Your Financial Journey</h2>
                <SignInForm />
              </div>
            </div>
          )}
        </div>
      </Unauthenticated>
    </div>
  );
}
