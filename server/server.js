const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { MongoClient, ObjectId } = require("mongodb");
const client = new MongoClient(process.env.MONGODB_URI);

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

//just tells us if we connected to mongo
async function connectDB() {
  await client.connect();
  console.log('Connected to MongoDB');
}

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Campus Marketplace Backend' });
});

// UC-01: Verify Student Account route stubs
app.post('/api/auth/register', (req, res) => {
  const { name, email, studentId } = req.body;
  if (!email || !email.endsWith('.edu')) {
    return res.status(400).json({ error: 'Valid university email required' });
  }
  res.status(200).json({ message: 'Verification challenge sent', email });
});

app.post('/api/auth/verify', (req, res) => {
  const { email, code } = req.body;
  if (code !== '123456') {
    return res.status(400).json({ error: 'Invalid or expired verification code' });
  }
  res.status(200).json({ message: 'Account verified successfully', email, verified: true });
});

// UC-02 & UC-03 & UC-05: Listings route stubs
app.get('/api/listings', async (req, res) => {
  try {
    const { status, min, max, category, search } = req.query;

    const filter = {};

    if (status === 'available') {
      filter.status = 'Available';
    } else if (status === 'sold') {
      filter.status = 'Sold';
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (min !== undefined || max !== undefined) {
      filter.price = {};
      if (min !== undefined) filter.price.$gte = Number(min);
      if (max !== undefined) filter.price.$lte = Number(max);
    }

    const listings = await client.db().collection('listings').find(filter).toArray();
    res.json(listings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

app.post('/api/listings', async (req, res) => {
  try {
    const { title, price, category, location, description, sellerEmail } = req.body;

    if (!title || price === undefined || !category || !description || !sellerEmail) {
      return res.status(400).json({ error: 'Missing required listing fields' });
    }

    const newListing = {
      title,
      price: Number(price),
      category,
      location: location || 'Campus Center',
      description,
      sellerEmail,
      status: 'Available',
      createdAt: new Date()
    };

    const result = await client.db().collection('listings').insertOne(newListing);

    res.status(201).json({
      message: 'Listing published successfully',
      listing: { ...newListing, _id: result.insertedId }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

app.patch('/api/listings/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await client.db().collection('listings').findOne({ _id: new ObjectId(id) });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    let newStatus;
    if(listing.status === 'Available') {
      newStatus = 'Sold';
    } else {
      newStatus = 'Available';
    }

    await client.db().collection('listings').updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: newStatus } }
    );

    res.json({ message: `Listing marked as ${newStatus}`, id, status: newStatus });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

app.delete('/api/listings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await client.db().collection('listings').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.json({ message: 'Listing removed successfully', id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove listing' });
  }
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

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Campus Marketplace server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to connect to MongoDB', err);
});