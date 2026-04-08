import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import * as admin from 'firebase-admin';

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!WEBHOOK_SECRET || authHeader !== `Bearer ${WEBHOOK_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { amount, user_id } = body;

    if (!amount || !user_id) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Logic to determine how many credits to add based on amount
    // For example: 1 INR = 10 Credits
    const creditsToAdd = Math.floor(Number(amount) * 10);

    // Update the user's document in Firestore
    const userRef = db.collection('users').doc(user_id);
    
    await userRef.update({
      is_paid: true,
      credits: admin.firestore.FieldValue.increment(creditsToAdd),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    return NextResponse.json({ success: true, message: 'Credits updated successfully' });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
