const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Custom class imports
const Auth = require('./auth')
const auth = new Auth();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Campus Marketplace Backend' });
});

// ----- UC-01: User Registration, Authentication, & Access Control Endpoints -----

// /api/auth/register:
//    POST endpoint that takes the passed in name, email and password
//    and sends a registration email.
app.post('/api/auth/register', (req, res) => {
  // Extract the user details from the body
  const { name, email, password } = req.body;
  
  // Send off the registration process to the auth class
  return auth.register(req, res, name, email, password);
});

// /api/auth/verify:
//    POST endpoint that takes the passed in email and code and
//    verifies the code sent to the email.
app.post('/api/auth/verify', (req, res) => {
  const { email, code } = req.body;
  
  // Send off the verification process to the auth class
  return auth.verify(req, res, email, code);
});

// /api/auth/users:
//    GET endpoint that simply returns the currentUsers array for now.
app.get('/api/auth/users', (req, res) => {
  return auth.getUsers(req, res);
});

// /api/auth/users/:userId:
//    GET endpoint that will eventually be used to fetch account details.
app.get('/api/auth/users/:userId', (req, res) => {
  // Extract the userId from url params
  const { userId } = req.params;
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  // Send off the login process to the auth class
  return auth.login(req, res, email, password);
})

// UC-02 & UC-03 & UC-05: Listings route stubs
app.get('/api/listings', (req, res) => {
  res.json([]);
});

app.post('/api/listings', (req, res) => {
  const { title, price, category } = req.body;
  if (!title || price === undefined || !category) {
    return res.status(400).json({ error: 'Missing required listing fields' });
  }
  res.status(201).json({ message: 'Listing published successfully', listing: req.body });
});

app.patch('/api/listings/:id/status', (req, res) => {
  const { status } = req.body;
  res.json({ message: `Listing marked as ${status}`, id: req.params.id, status });
});

app.delete('/api/listings/:id', (req, res) => {
  res.json({ message: 'Listing removed successfully', id: req.params.id });
});

// UC-04: message seller
// temporary in-memory message storage for prototype testing
const messages = [];

// retrieve those messages that belongs to a conversation
app.get('/api/messages/:conversationId', (req, res) => {
  const { conversationId } = req.params;

  const conversationMessages = messages.filter(
    (message) => message.conversationId === conversationId
  );

  res.json(conversationMessages);
});

// send new message
app.post('/api/messages', (req, res) => {
  const { conversationId, text, senderId, receiverId } = req.body;

  if (
    typeof conversationId !== 'string' ||
    !conversationId.trim() ||
    typeof text !== 'string' ||
    !text.trim() ||
    typeof senderId !== 'string' ||
    !senderId.trim() ||
    typeof receiverId !== 'string' ||
    !receiverId.trim()
  ) {
    return res.status(400).json({
      error: 'Conversation, sender, receiver, and message text are required.'
    });
  }

  const newMessage = {
    id: String(messages.length + 1),
    conversationId: conversationId.trim(),
    senderId: senderId.trim(),
    receiverId: receiverId.trim(),
    text: text.trim(),
    sentAt: new Date().toISOString()
  };

  messages.push(newMessage);

  res.status(201).json({
    message: 'Message sent successfully',
    data: newMessage
  });
});

app.listen(PORT, () => {
  console.log(`Campus Marketplace server running on http://localhost:${PORT}`);
});
