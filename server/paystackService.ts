const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

interface PaystackResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

interface InitializeTransactionData {
  authorization_url: string;
  access_code: string;
  reference: string;
}

interface VerifyTransactionData {
  id: number;
  status: string;
  reference: string;
  amount: number;
  currency: string;
  customer: {
    email: string;
    customer_code: string;
  };
  metadata: any;
}

interface TransferRecipientData {
  recipient_code: string;
  type: string;
  name: string;
  details: {
    account_number: string;
    account_name: string;
    bank_code: string;
    bank_name: string;
  };
}

interface TransferData {
  transfer_code: string;
  reference: string;
  status: string;
  amount: number;
}

async function paystackRequest<T>(endpoint: string, method: string = 'GET', body?: any): Promise<PaystackResponse<T>> {
  if (!PAYSTACK_SECRET_KEY) {
    throw new Error('PAYSTACK_SECRET_KEY is not configured');
  }

  const response = await fetch(`https://api.paystack.co${endpoint}`, {
    method,
    headers: {
      'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Paystack API error');
  }

  return data as PaystackResponse<T>;
}

export class PaystackService {
  async initializeTransaction(email: string, amount: number, currency: string = 'NGN', metadata?: any, callbackUrl?: string) {
    const amountInKobo = Math.round(amount * 100);
    
    return await paystackRequest<InitializeTransactionData>('/transaction/initialize', 'POST', {
      email,
      amount: amountInKobo,
      currency,
      metadata,
      callback_url: callbackUrl,
    });
  }

  async verifyTransaction(reference: string) {
    return await paystackRequest<VerifyTransactionData>(`/transaction/verify/${reference}`);
  }

  async createTransferRecipient(name: string, accountNumber: string, bankCode: string, currency: string = 'NGN') {
    return await paystackRequest<TransferRecipientData>('/transferrecipient', 'POST', {
      type: 'nuban',
      name,
      account_number: accountNumber,
      bank_code: bankCode,
      currency,
    });
  }

  async initiateTransfer(amount: number, recipientCode: string, reason: string, reference?: string) {
    const amountInKobo = Math.round(amount * 100);
    
    return await paystackRequest<TransferData>('/transfer', 'POST', {
      source: 'balance',
      amount: amountInKobo,
      recipient: recipientCode,
      reason,
      reference,
    });
  }

  async listBanks(country: string = 'nigeria') {
    return await paystackRequest<any[]>(`/bank?country=${country}`);
  }

  async resolveAccountNumber(accountNumber: string, bankCode: string) {
    return await paystackRequest<{ account_number: string; account_name: string }>(
      `/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`
    );
  }

  async getBalance() {
    return await paystackRequest<{ currency: string; balance: number }[]>('/balance');
  }

  isConfigured(): boolean {
    return !!PAYSTACK_SECRET_KEY;
  }
}

export const paystackService = new PaystackService();
