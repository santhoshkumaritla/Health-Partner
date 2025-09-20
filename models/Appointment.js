import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctorName: { type: String, required: true },
  specialization: { type: String, default: '' },
  date: { type: String, required: true }, // ISO date string or formatted date
  timeSlot: { type: String, required: true },
  patientName: { type: String, required: true },
  patientPhone: { type: String, required: true },
  reason: { type: String, default: '' },
  status: { type: String, enum: ['scheduled', 'cancelled'], default: 'scheduled' },
  meetLink: { type: String, default: '' },
}, { timestamps: true });

appointmentSchema.index({ doctorName: 1, date: 1, timeSlot: 1, status: 1 });

export default mongoose.model('Appointment', appointmentSchema);


