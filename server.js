
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.json());

const usersFile = path.join(__dirname, "users.json");

function readUsers() {
    const data = fs.readFileSync(usersFile, "utf8");
    return JSON.parse(data).users;
}

function writeUsers(users) {
    fs.writeFileSync(
        usersFile,
        JSON.stringify({ users }, null, 2)
    );
}

const PORT = 3000;

app.post("/user", (req, res) => {
    const { name, age, email } = req.body;

    if (!name || age === undefined || !email) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const users = readUsers();

    for (const id of Object.keys(users)) {
        if (users[id].email.toLowerCase() === email.toLowerCase()) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }
    }

    const ids = Object.keys(users).map(Number);
    const id = ids.length > 0 ? Math.max(...ids) + 1 : 1;

    users[id] = {
        id,
        name,
        age,
        email
    };

    writeUsers(users);

    res.status(201).json({
        message: "User added successfully",
        user: users[id]
    });
});

app.patch("/user/:id", (req, res) => {
    const id = req.params.id;

    const users = readUsers();

    if (!users[id]) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    const { name, age, email } = req.body;

    if (name !== undefined) users[id].name = name;
    if (age !== undefined) users[id].age = age;
    if (email !== undefined) {
    const emailExists = Object.keys(users).some(
        userId =>
            userId !== id &&
            users[userId].email.toLowerCase() === email.toLowerCase()
    );

    if (emailExists) {
        return res.status(409).json({
            message: "Email already exists"
        });
    }

    users[id].email = email;
}
    writeUsers(users);

    res.status(200).json({
        message: "User updated successfully",
        user: users[id]
    });
});
app.delete("/user/:id", (req, res) => {
    const id = req.params.id;

    const users = readUsers();

    if (!users[id]) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    delete users[id];

    writeUsers(users);

    res.status(200).json({
        message: "User deleted successfully"
    });
});
app.delete("/user/:id", deleteUser);
app.delete("/user", deleteUser);

app.get("/user", (req, res) => {
    const users = readUsers();

    res.status(200).json({
        message: "Users retrieved successfully",
        users
    });
});
app.get("/user/getByName", (req, res) => {
    const name = req.query.name;

    const users = readUsers();

    const foundUsers = Object.values(users).filter(
        user => user.name.toLowerCase() === name.toLowerCase()
    );

    if (foundUsers.length === 0) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json({
        message: "Users found successfully",
        users: foundUsers
    });
});
app.get("/user/filter", (req, res) => {
    const minAge = Number(req.query.minAge);

    if (req.query.minAge === undefined || isNaN(minAge)) {
        return res.status(400).json({
            message: "Please provide a valid minimum age"
        });
    }

    const users = readUsers();

    const filteredUsers = Object.values(users).filter(
        user => user.age >= minAge
    );

    res.status(200).json({
        message: "Users filtered successfully",
        users: filteredUsers
    });
});
app.get("/user/:id", (req, res) => {
    const id = req.params.id;

    const users = readUsers();

    if (!users[id]) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json({
        message: "User retrieved successfully",
        user: users[id]
    });
});
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
