import mongoose from 'mongoose';

const DailyLogSchema = new mongoose.Schema({
  date: { 
    type: String, 
    required: true, 
    unique: true // يضمن أن كل يوم له سجل واحد فقط (مثال: 2026-07-01)
  },
  progressPercentage: { 
    type: Number, 
    default: 0 
  },
  tasks: {
    fajr: { type: Boolean, default: false },
    quran: { type: Boolean, default: false },
    devWork: { type: Boolean, default: false },
    physioWork: { type: Boolean, default: false },
    dhuhr: { type: Boolean, default: false },
    sport: { type: Boolean, default: false },
    meal: { type: Boolean, default: false },
    cleaning: { type: Boolean, default: false },
    asr: { type: Boolean, default: false },
    study: { type: Boolean, default: false },
    maghrib: { type: Boolean, default: false },
    family: { type: Boolean, default: false },
    planning: { type: Boolean, default: false },
    isha: { type: Boolean, default: false },
    noFood: { type: Boolean, default: false },
    noWater: { type: Boolean, default: false },
    noScreens: { type: Boolean, default: false },
  }
}, { timestamps: true });

export default mongoose.models.DailyLog || mongoose.model('DailyLog', DailyLogSchema);
