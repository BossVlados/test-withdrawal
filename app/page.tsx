import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Wallet } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">
              <Wallet className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
            USDT Withdrawal System
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Secure, reliable, and fast cryptocurrency withdrawals with built-in idempotency protection
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900">
                  <span className="text-lg">🔒</span>
                </div>
                <span>Secure Transactions</span>
              </CardTitle>
              <CardDescription>
                Protected with idempotency keys to prevent duplicate submissions
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900">
                  <span className="text-lg">⚡</span>
                </div>
                <span>Fast Processing</span>
              </CardTitle>
              <CardDescription>
                Withdrawals typically complete within 1-5 minutes
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900">
                  <span className="text-lg">🔄</span>
                </div>
                <span>Network Resilience</span>
              </CardTitle>
              <CardDescription>
                Automatic retry mechanism for network failures
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900">
                  <span className="text-lg">📊</span>
                </div>
                <span>Real-time Status</span>
              </CardTitle>
              <CardDescription>
                Track your withdrawal status in real-time
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Card className="border-2 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="text-2xl">Ready to withdraw?</CardTitle>
            <CardDescription>
              Start your withdrawal process now
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/withdraw">
              <Button size="lg" className="w-full group">
                Go to Withdrawal Page
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>Test Project for Rybakov Artem Vladimirovich</p>
        </div>
      </div>
    </div>
  );
}
