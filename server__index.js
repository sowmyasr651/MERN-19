import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
app.use(cors());
app.use(express.json());

await mongoose.connect(process.env.MONGO_URI);

const User = mongoose.model('User', new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}));

const Todo = mongoose.model('Todo', new mongoose.Schema({
  text: { type: String, required: true },
  done: { type: Boolean, default: false },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}));

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).send({ message: 'Unauthorized' });
  }
};

app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;
  if (await User.findOne({ email })) {
    return res.status(400).send({ message: 'User already exists' });
  }
  const hashed = await bcrypt.hash(password, 10);
  await User.create({ email, password: hashed });
  res.status(201).send({ message: 'Registered' });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).send({ message: 'Invalid email or password' });
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.send({ token });
});

app.get('/api/todos', auth, async (req, res) => {
  res.send(await Todo.find({ user: req.userId }));
});

app.post('/api/todos', auth, async (req, res) => {
  const todo = await Todo.create({ text: req.body.text, user: req.userId });
  res.status(201).send(todo);
});

app.put('/api/todos/:id', auth, async (req, res) => {
  const todo = await Todo.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { text: req.body.text, done: req.body.done },
    { returnDocument: 'after', runValidators: true }
  );
  if (!todo) return res.status(404).send({ message: 'Todo not found' });
  res.send(todo);
});

app.delete('/api/todos/:id', auth, async (req, res) => {
  const todo = await Todo.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!todo) return res.status(404).send({ message: 'Todo not found' });
  res.send(todo);
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
