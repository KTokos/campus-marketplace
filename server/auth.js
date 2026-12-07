const bcrypt = require('bcrypt');

async function hashPassword(plainPassword) {
    const saltRounds = 12;
    const hash = await bcrypt.hash(plainPassword, saltRounds);

    // Save hash to database, includes salt
    return hash;
}

async function verifyPassword(plainPassword, storedHash) {
    const isMatch = await bcrypt.compare(plainPassword, storedHash);

    // Returns true or false
    return isMatch;
}

class Auth {

    // register(name, email, password):
    //      Currently validates parameters and adds a user to the currentUsers array.
    async register(users, req, res, name, email, password) {
        // Validate email address is an albany email address
        if (!email || !email.endsWith('albany.edu')) {
            return res.status(400).json({ error: 'Valid albany university email required' });
        }

        // Validate name and password exist
        if (!name || !password) {
            return res.status(400).json({ error: 'Name and password as required.' })
        }

        // Validate non-blank text
        if (name.trim() === '' || password.trim() === '') {
            return res.status(400).json({ error: 'Name and password are required.' });
        }

        // Check username, and email against MongoDB (for now the currentUsers array)
        const user = await users.findOne({
            name: name
        });
        if (user !== null) {
            return res.status(400).json({ error: "Username already exists." });
        }
        const userEmail = await users.findOne({
            email: email
        });
        if (userEmail !== null) {
            return res.status(400).json({ error: "Email already exists." });
        }

        // Hash password
        let hash = await hashPassword(password);

        // Else, insert the new user into the db
        let newUser = {
            name: name,
            email: email,
            hash: hash
        }
        await users.insertOne(newUser);

        // Find user to verify creation
        const confirmUser = await users.findOne({
            email: email
        });

        // Check if user was created
        if (confirmUser === null) {
            // Failed to create user, return error message
            return res.status(400).json({
                error: "Failed to create user, please try again."
            });
        }

        return res.status(200).json({ message: 'Verification challenge sent', email });
    }

    // verify(req, res, email, code):
    //      Dummy verification logic that simply asks for a simple sequence of numbers.
    verify(users, req, res, email, code) {
        if (code !== '1234') {
            return res.status(400).json({ error: 'Invalid or expired verification code' });
        }

        console.log("Successfully verified " + email);

        return res.status(200).json({ message: 'Account verified successfully', email, verified: true });
    }

    // getUsers(req, res):
    //      Get method that returns the users without the hashes
    async getUsers(users, req, res) {
        try {
            // Get users, exclude the hashes
            const _users = await users.find({}).project({ hash: 0 }).toArray();
            return res.status(200).json(_users);
        }
        catch (error) {
            // Return an error message if something happens
            console.error('Error fetching users:', error);
            return res.status(400).json({ error: 'Server error retreving users.' });
        }
        
    }

    // login(req, res, email, password):
    //      Verifies the user is in the currentUsers array.
    async login(users, req, res, email, password) {
        // Validate email address is an albany email address
        if (!email || !email.endsWith('albany.edu')) {
            return res.status(400).json({ error: 'Valid albany university email required' });
        }

        // Validate name and password exist
        if (!email || !password) {
            return res.status(400).json({ error: 'Name and password as required.' })
        }

        // Validate non-blank text
        if (email.trim() === '' || password.trim() === '') {
            return res.status(400).json({ error: 'Name and password are required.' });
        }

        // Check db for email and retrieve hash for that email
        const confirmUser = await users.findOne({
            email: email
        });

        // Verify the user exists first
        if (confirmUser === null) {
            // User doesn't exist, return error message
            return res.status(400).json({ error: "Invalid credentials." });
        }

        // Check password with hash from user
        const isMatch = await verifyPassword(password, confirmUser.hash);

        // Check if password is a match
        if (isMatch) {
            // Return a success message
            return res.status(200).json({ message: "Successful login." });
        }
        else {
            // Return an error message
            return res.status(400).json({ error: "Invalid credentials." });
        }
    }
}
module.exports = Auth;