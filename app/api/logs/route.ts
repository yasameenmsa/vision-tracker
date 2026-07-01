import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import DailyLog from '@/models/DailyLog';

// جلب جميع السجلات لعرضها في لوحة التحكم
export async function GET() {
  await dbConnect();
  try {
    // جلب السجلات مرتبة من الأقدم للأحدث للرسم البياني
    const logs = await DailyLog.find({}).sort({ date: 1 });
    return NextResponse.json({ success: true, data: logs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// تحديث أو إنشاء سجل اليوم
export async function POST(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();
    const { date, tasks, progressPercentage } = body;

    const log = await DailyLog.findOneAndUpdate(
      { date: date },
      { tasks, progressPercentage },
      { new: true, upsert: true } // Upsert: ينشئ سجل جديد إذا لم يكن اليوم موجوداً
    );

    return NextResponse.json({ success: true, data: log });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
