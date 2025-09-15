import { NextResponse } from 'next/server';
import path from 'path';

const AIDataBridge = require('../../../lib/aiDataBridge');

export async function GET() {
  try {
    const dataBridge = new AIDataBridge();
    const data = dataBridge.getAPIData();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}