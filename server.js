import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import connectDB from './db.js';
import User from './models/User.js';
import Appointment from './models/Appointment.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// Middleware: Require auth (placed before routes that use it)
const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Missing token' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.id;
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// SOS endpoint used by SOSButton
app.post('/api/sos', (req, res) => {
  // Here you can integrate Twilio or other alerting; for now, just acknowledge
  return res.json({ success: true });
});

// ======= Minimal endpoints used by frontend =======
// In-memory stores (replace with Mongo models later)
const doctors = [
  { _id: 'd1', name: 'Dr. Naresh', specialization: 'Cardiology', availability: [] },
  { _id: 'd2', name: 'Dr. Suresh', specialization: 'Cardiology', availability: [] },
  { _id: 'd3', name: 'Dr. Siva', specialization: 'Orthopedics', availability: [] },
  { _id: 'd4', name: 'Dr. Balu', specialization: 'Orthopedics', availability: [] },
  { _id: 'd5', name: 'Dr. Raju', specialization: 'Neurology', availability: [] },
  { _id: 'd6', name: 'Dr. Harsha', specialization: 'Neurology', availability: [] },
  { _id: 'd7', name: 'Dr. Santhosh', specialization: 'Pediatrics', availability: [] },
  { _id: 'd8', name: 'Dr. Mahesh', specialization: 'Pediatrics', availability: [] },
];
let appointments = [];
let chatMessages = [];

// Doctors list
app.get('/api/doctors', (req, res) => {
  res.json(doctors);
});

// Chat save
app.post('/api/chat/save', (req, res) => {
  const { message, speaker } = req.body || {};
  chatMessages.push({ message, speaker, at: Date.now() });
  res.json({ success: true });
});

// Appointments
app.get('/api/appointments/my-appointments', requireAuth, async (req, res) => {
  try {
    const list = await Appointment.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch appointments' });
  }
});

app.post('/api/appointments/book', requireAuth, async (req, res) => {
  try {
    const { doctorName, specialization, date, timeSlot, patientName, patientPhone, reason } = req.body || {};
    if (!doctorName || !date || !timeSlot || !patientName || !patientPhone || !reason) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    const conflict = await Appointment.findOne({ doctorName, date, timeSlot, status: 'scheduled' });
    if (conflict) {
      return res.status(409).json({ success: false, message: 'Slot already booked' });
    }
    const created = await Appointment.create({
      userId: req.userId,
      doctorName,
      specialization: specialization || '',
      date,
      timeSlot,
      patientName,
      patientPhone,
      reason,
      status: 'scheduled',
      meetLink: ''
    });
    res.status(201).json({ success: true, appointment: created });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to book appointment' });
  }
});

app.put('/api/appointments/cancel/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const found = await Appointment.findOne({ _id: id, userId: req.userId });
    if (!found) return res.status(404).json({ success: false, message: 'Appointment not found' });
    found.status = 'cancelled';
    await found.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to cancel appointment' });
  }
});

app.post('/api/appointments/check-availability', async (req, res) => {
  try {
    const { doctorName, date, timeSlot } = req.body || {};
    const isTaken = await Appointment.exists({ doctorName, date, timeSlot, status: 'scheduled' });
    res.json({ available: !isTaken });
  } catch (err) {
    res.status(500).json({ available: false });
  }
});

// Reschedule appointment
app.put('/api/appointments/reschedule/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { date, timeSlot, doctorName, specialization, patientName, patientPhone, reason } = req.body || {};
    const found = await Appointment.findOne({ _id: id, userId: req.userId });
    if (!found) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (!date || !timeSlot) {
      return res.status(400).json({ success: false, message: 'date and timeSlot are required' });
    }

    const targetDoctor = doctorName || found.doctorName;
    const hasConflict = await Appointment.exists({
      _id: { $ne: id },
      doctorName: targetDoctor,
      date,
      timeSlot,
      status: 'scheduled'
    });
    if (hasConflict) {
      return res.status(409).json({ success: false, message: 'Selected slot is already booked' });
    }

    found.date = date;
    found.timeSlot = timeSlot;
    if (doctorName) found.doctorName = doctorName;
    if (specialization !== undefined) found.specialization = specialization;
    if (patientName) found.patientName = patientName;
    if (patientPhone) found.patientPhone = patientPhone;
    if (reason !== undefined) found.reason = reason;
    if (found.status === 'cancelled') found.status = 'scheduled';
    await found.save();
    return res.json({ success: true, appointment: found });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to reschedule appointment' });
  }
});

app.post('/api/appointments/create-meet', requireAuth, async (req, res) => {
  try {
    const { appointmentId } = req.body || {};
    const found = await Appointment.findOne({ _id: appointmentId, userId: req.userId });
    if (!found) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (!found.meetLink) {
      found.meetLink = `https://meet.jit.si/${appointmentId}`;
      await found.save();
    }
    res.json({ success: true, meetLink: found.meetLink });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create meeting link' });
  }
});

// Health monitor save
app.post('/api/health-monitor', (req, res) => {
  // Accept and acknowledge payload
  res.status(201).json({ success: true });
});

// Auth: Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email, password are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashed });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const matches = await bcrypt.compare(password, user.password);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

// Protected route: profile
app.get('/api/user/profile', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to DB', err);
    process.exit(1);
  });


