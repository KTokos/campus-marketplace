const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Custom class imports
const Auth = require('./auth')
const auth = new Auth();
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

// Select a database and a collection
const db = client.db("campus_marketplace");
const users = db.collection("users");

// ----- UC-01: User Registration, Authentication, & Access Control Endpoints -----

// /api/auth/register:
//    POST endpoint that takes the passed in name, email and password
//    and sends a registration email.
app.post('/api/auth/register', (req, res) => {
  // Extract the user details from the body
  const { name, email, password } = req.body;

  // Send off the registration process to the auth class
  return auth.register(users, req, res, name, email, password);
});

// /api/auth/verify:
//    POST endpoint that takes the passed in email and code and
//    verifies the code sent to the email.
app.post('/api/auth/verify', (req, res) => {
  const { email, code } = req.body;

  // Send off the verification process to the auth class
  return auth.verify(users, req, res, email, code);
});

// /api/auth/users:
//    GET endpoint that simply returns the currentUsers array for now.
app.get('/api/auth/users', (req, res) => {
  return auth.getUsers(users, req, res);
});

// /api/auth/users/:userId:
//    GET endpoint that will eventually be used to fetch account details.
app.get('/api/auth/users/:userId', async (req, res) => {
  try {
    // Extract the userId from url params
    const { userId } = req.params;

    // Validate the userId as an ObjectID
    if (!ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid user ID format." });
    }

    // Convert string to ObjectId and exclude the password hash from the projection
    const user = await users.findOne(
      { _id: new ObjectId(userId) },
      { projection: { hash: 0 } }
    );

    // Verify user exists
    if (!user) {
      // User doesn't exist
      return res.status(404).json({ error: "No user found." });
    }

    // User exists
    return res.status(200).json({
      message: "User found.",
      user: user
    });
  } catch (error) {
    console.error("Error fetching user details:", error);
    return res.status(500).json({ error: "Server error retrieving user details. "});
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  // Send off the login process to the auth class
  return auth.login(users, req, res, email, password);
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
    if (listing.status === 'Available') {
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

// ----- uc-04: message a seller (us-06) -----

// retrieve sent and received messages for user
// identity is supplied by client until secure authentication
// is integrated by team.
app.get('/api/messages', async (req, res) => {
  try {
    const { userId } = req.query;

    if (typeof userId !== 'string' || !userId.trim()) {
      return res.status(400).json({
        error: 'User email is required.'
      });
    }

    const messages = await client.db()
      .collection('messages')
      .find({
        $or: [
          { senderId: userId.trim() },
          { receiverId: userId.trim() }
        ]
      })
      .sort({ sentAt: 1 })
      .toArray();

    res.json(messages);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to retrieve messages.'
    });
  }
});

// retrieve messages associated with specific listing
// and requesting user's email.
app.get('/api/messages/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.query;

    if (!ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        error: 'Invalid listing ID.'
      });
    }

    if (typeof userId !== 'string' || !userId.trim()) {
      return res.status(400).json({
        error: 'User email is required.'
      });
    }

    const messages = await client.db()
      .collection('messages')
      .find({
        conversationId,
        $or: [
          { senderId: userId.trim() },
          { receiverId: userId.trim() }
        ]
      })
      .sort({ sentAt: 1 })
      .toArray();

    res.json(messages);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to load conversation.'
    });
  }
});

// validate and store new buyer inquiry
app.post('/api/messages', async (req, res) => {
  try {
    const {
      conversationId,
      text,
      senderId,
      receiverId
    } = req.body;

    // reject missing or invalid fields
    if (
      typeof conversationId !== 'string' ||
      !ObjectId.isValid(conversationId) ||
      typeof text !== 'string' ||
      !text.trim() ||
      typeof senderId !== 'string' ||
      !senderId.trim() ||
      typeof receiverId !== 'string' ||
      !receiverId.trim()
    ) {
      return res.status(400).json({
        error: 'Valid listing, sender, receiver, and message text are required.'
      });
    }

    // retrieve actual listing from MongoDB
    const listing = await client.db()
      .collection('listings')
      .findOne({
        _id: new ObjectId(conversationId)
      });

    // reject those inquiries about removed listings
    if (!listing) {
      return res.status(404).json({
        error: 'This listing no longer exists.'
      });
    }

    // reject those inquiries about unavailable listings
    if (listing.status !== 'Available') {
      return res.status(400).json({
        error: 'This listing is no longer available.'
      });
    }

    // prevent the users from messaging themselves
    if (
      senderId.trim().toLowerCase() ===
      listing.sellerEmail.trim().toLowerCase()
    ) {
      return res.status(400).json({
        error: 'You cannot message yourself about your own listing.'
      });
    }

    // ensure receiver is the actual listing owner
    if (receiverId.trim() !== listing.sellerEmail) {
      return res.status(400).json({
        error: 'The selected seller does not match this listing.'
      });
    }

    // create message record
    const newMessage = {
      conversationId,
      senderId: senderId.trim(),
      receiverId: listing.sellerEmail,
      itemTitle: listing.title,
      text: text.trim(),
      sentAt: new Date().toISOString()
    };

    // stores message permanently in mongoDB
    const result = await client.db()
      .collection('messages')
      .insertOne(newMessage);

    // returns success only after the database insertion
    res.status(201).json({
      message: 'Message sent successfully',
      data: {
        ...newMessage,
        _id: result.insertedId,
        id: String(result.insertedId)
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to send message. Please try again.'
    });
  }
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Campus Marketplace server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to connect to MongoDB', err);
});