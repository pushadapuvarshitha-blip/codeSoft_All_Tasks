const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const JWT_SECRET = 'your_super_secret_jwt_key';
mongoose.connect('mongodb://127.0.0.1:27017/jobboard')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error(err));

// --- Multer Setup for Resume Uploads ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// --- Mongoose Schemas ---
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['employer', 'candidate'], default: 'candidate' }
});

const JobSchema = new mongoose.Schema({
  title: String,
  company: String,
  location: String,
  salary: String,
  description: String,
  featured: { type: Boolean, default: false },
  employerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

const ApplicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  candidateName: String,
  candidateEmail: String,
  resumePath: String,
  status: { type: String, default: 'Applied' },
  appliedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Job = mongoose.model('Job', JobSchema);
const Application = mongoose.model('Application', ApplicationSchema);

// --- Auth Middleware ---
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Access denied' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(400).json({ message: 'Invalid token' });
  }
};

// --- Auth Routes ---
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, role });
    res.status(201).json({ message: 'User registered', userId: user._id });
  } catch (err) {
    res.status(400).json({ message: 'Email already exists' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET);
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});

// --- Job Routes ---
app.get('/api/jobs', async (req, res) => {
  const { search } = req.query;
  const query = search
    ? {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } },
          { location: { $regex: search, $options: 'i' } }
        ]
      }
    : {};
  const jobs = await Job.find(query).sort({ createdAt: -1 });
  res.json(jobs);
});

app.post('/api/jobs', auth, async (req, res) => {
  if (req.user.role !== 'employer') return res.status(403).json({ message: 'Employers only' });
  const job = await Job.create({ ...req.body, employerId: req.user.id });
  res.status(201).json(job);
});

// --- Application Routes ---
app.post('/api/apply/:jobId', auth, upload.single('resume'), async (req, res) => {
  const application = await Application.create({
    jobId: req.params.jobId,
    candidateId: req.user.id,
    candidateName: req.body.name,
    candidateEmail: req.body.email,
    resumePath: req.file ? `/uploads/${req.file.filename}` : ''
  });
  // Note: Integrate Nodemailer here for real email notifications
  console.log(`Email notification triggered for ${req.body.email}`);
  res.status(201).json({ message: 'Application submitted successfully!', application });
});

app.get('/api/my-applications', auth, async (req, res) => {
  const apps = await Application.find({ candidateId: req.user.id }).populate('jobId');
  res.json(apps);
});

app.listen(5000, () => console.log('Server running on http://localhost:5000'));
