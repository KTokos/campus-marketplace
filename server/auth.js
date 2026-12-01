class Auth {
    // Temp array for storing users
    currentUsers = []

    // register(name, email, password):
    //      Currently validates parameters and adds a user to the currentUsers array.
    register(req, res, name, email, password) {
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
        for (const user of this.currentUsers) {
            // Check if a user exists under this name already
            if (user.name === name || user.email === email) {
                return res.status(400).json({ error: 'User already exists.' });
            }
        }

        // Hash password

        // Else, insert the new user into the array
        let newUser = {
            name: name,
            email: email,
            password: password
        }
        this.currentUsers.push(newUser);

        console.log(this.currentUsers);

        return res.status(200).json({ message: 'Verification challenge sent', email });
    }

    // verify(req, res, email, code):
    //      Dummy verification logic that simply asks for a simple sequence of numbers.
    verify(req, res, email, code) {
        if (code !== '1234') {
            return res.status(400).json({ error: 'Invalid or expired verification code' });
        }

        console.log("Successfully verified " + email);

        return res.status(200).json({ message: 'Account verified successfully', email, verified: true });
    }

    // getUsers(req, res):
    //      Simply get method that returns the users array for now.
    getUsers(req, res) {
        return res.status(200).json(this.currentUsers);
    }

    // login(req, res, email, password):
    //      Verifies the user is in the currentUsers array.
    login(req, res, email, password) {
        // Validate email address is an albany email address
        if (!email || !email.endsWith('albany.edu')) {
            return res.status(400).json({ error: 'Valid albany university email required' });
        }

        // Validate name and password exist
        if (!email|| !password) {
            return res.status(400).json({ error: 'Name and password as required.' })
        }

        // Validate non-blank text
        if (email.trim() === '' || password.trim() === '') {
            return res.status(400).json({ error: 'Name and password are required.' });
        }

        // Check username against MongoDB (for now the currentUsers array)
        for (const user of this.currentUsers) {
            // Check if a user exists under this name already
            if (user.email === email && user.password === password) {
                return res.status(200).json({ message: 'User successfully found.' });
            }
        }

        return res.status(400).json({ error: 'No user found.' })
    }
}
module.exports = Auth;