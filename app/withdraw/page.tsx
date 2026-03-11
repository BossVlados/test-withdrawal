'use client';

import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useWithdrawalStore } from '@/store/withdrawalStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader as Loader2, CircleAlert as AlertCircle, CircleCheck as CheckCircle2, ArrowLeft } from 'lucide-react';

export default function WithdrawPage() {
  const [amount, setAmount] = useState('');
  const [destination, setDestination] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const { state, withdrawal, error, isSubmitting, submitWithdrawal, reset, clearError } = useWithdrawalStore();

  useEffect(() => {
    setIdempotencyKey(uuidv4());
  }, []);

  useEffect(() => {
    const storedWithdrawal = useWithdrawalStore.getState().withdrawal;
    const storedLastSubmit = useWithdrawalStore.getState().lastSubmitTime;

    if (storedWithdrawal && storedLastSubmit) {
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
      if (storedLastSubmit > fiveMinutesAgo) {
      }
    }
  }, []);

  const amountNum = parseFloat(amount);
  const isAmountValid = !isNaN(amountNum) && amountNum > 0;
  const isDestinationValid = destination.trim().length > 0;
  const isFormValid = isAmountValid && isDestinationValid && confirmed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid || isSubmitting) {
      return;
    }

    try {
      await submitWithdrawal(amountNum, destination.trim(), idempotencyKey);
      setRetryCount(0);
    } catch (error) {
      console.error('Submission error:', error);
    }
  };

  const handleRetry = async () => {
    if (isSubmitting) return;

    setRetryCount((prev) => prev + 1);
    clearError();

    try {
      await submitWithdrawal(amountNum, destination.trim(), idempotencyKey);
    } catch (error) {
      console.error('Retry error:', error);
    }
  };

  const handleReset = () => {
    reset();
    setAmount('');
    setDestination('');
    setConfirmed(false);
    setIdempotencyKey(uuidv4());
    setRetryCount(0);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'secondary',
      processing: 'default',
      completed: 'default',
      failed: 'destructive',
    };

    return (
      <Badge variant={variants[status] || 'outline'}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  if (state === 'success' && withdrawal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-green-200 dark:border-green-900">
            <CardHeader className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                  <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Withdrawal Submitted</CardTitle>
                  <CardDescription>Your withdrawal request has been created successfully</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b">
                  <span className="text-sm font-medium text-muted-foreground">Withdrawal ID</span>
                  <span className="text-sm font-mono">{withdrawal.id}</span>
                </div>

                <div className="flex justify-between items-center py-3 border-b">
                  <span className="text-sm font-medium text-muted-foreground">Amount</span>
                  <span className="text-lg font-semibold">{withdrawal.amount} USDT</span>
                </div>

                <div className="flex justify-between items-center py-3 border-b">
                  <span className="text-sm font-medium text-muted-foreground">Destination</span>
                  <span className="text-sm font-mono truncate max-w-xs">{withdrawal.destination}</span>
                </div>

                <div className="flex justify-between items-center py-3 border-b">
                  <span className="text-sm font-medium text-muted-foreground">Status</span>
                  {getStatusBadge(withdrawal.status)}
                </div>

                <div className="flex justify-between items-center py-3">
                  <span className="text-sm font-medium text-muted-foreground">Created At</span>
                  <span className="text-sm">
                    {new Date(withdrawal.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <AlertDescription className="text-blue-800 dark:text-blue-200">
                  Your withdrawal is being processed. This typically takes 1-5 minutes.
                </AlertDescription>
              </Alert>

              <Button
                onClick={handleReset}
                variant="outline"
                className="w-full"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Create Another Withdrawal
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Withdraw USDT</CardTitle>
            <CardDescription>
              Enter the amount and destination address to withdraw your funds
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription className="flex items-center justify-between">
                    <span>{error}</span>
                    {retryCount < 3 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleRetry}
                        disabled={isSubmitting}
                        className="ml-4"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                            Retrying...
                          </>
                        ) : (
                          'Retry'
                        )}
                      </Button>
                    )}
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="amount">
                  Amount (USDT) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={isSubmitting}
                  className={
                    amount && !isAmountValid
                      ? 'border-red-500 focus-visible:ring-red-500'
                      : ''
                  }
                />
                {amount && !isAmountValid && (
                  <p className="text-sm text-red-500">Amount must be greater than 0</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="destination">
                  Destination Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="destination"
                  type="text"
                  placeholder="0x..."
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  disabled={isSubmitting}
                  className={
                    destination && !isDestinationValid
                      ? 'border-red-500 focus-visible:ring-red-500'
                      : ''
                  }
                />
                {destination && !isDestinationValid && (
                  <p className="text-sm text-red-500">Destination address is required</p>
                )}
              </div>

              <div className="flex items-start space-x-3 rounded-lg border p-4 bg-slate-50 dark:bg-slate-900">
                <Checkbox
                  id="confirm"
                  checked={confirmed}
                  onCheckedChange={(checked) => setConfirmed(checked as boolean)}
                  disabled={isSubmitting}
                />
                <div className="space-y-1">
                  <Label
                    htmlFor="confirm"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    I confirm this withdrawal
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    I have verified the destination address and understand that this action cannot be undone.
                  </p>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={!isFormValid || isSubmitting}
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Submit Withdrawal'
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Processing typically takes 1-5 minutes. You will receive a confirmation once completed.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
