// server.js
const express = require("express");
const crypto = require("crypto");

const app = express();
app.use(express.json());

let companyData = null;
let accessToken = null;

// REGISTER API
app.post("/test/register", (req, res) => {
    const {
        companyName,
        ownerName,
        rollNo,
        ownerEmail,
        accessCode
    } = req.body;

    const clientID = crypto.randomUUID();
    const clientSecret = crypto.randomBytes(16).toString("hex");

    companyData = {
        companyName,
        ownerName,
        rollNo,
        ownerEmail,
        accessCode,
        clientID,
        clientSecret
    };

    res.json({
        companyName,
        clientID,
        clientSecret,
        ownerName,
        ownerEmail,
        rollNo
    });
});

// AUTH API
app.post("/test/auth", (req, res) => {

    const { clientID, clientSecret } = req.body;

    if (
        !companyData ||
        clientID !== companyData.clientID ||
        clientSecret !== companyData.clientSecret
    ) {
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }

    accessToken = crypto.randomBytes(64).toString("hex");

    res.json({
        token_type: "Bearer",
        access_token: accessToken,
        expires_in: 3600
    });
});

// QUESTIONS API
app.get("/test/questions", (req, res) => {

    const auth = req.headers.authorization;

    if (!auth) {
        return res.status(401).json({
            message: "Authorization header missing"
        });
    }

    const token = auth.split(" ")[1];

    if (token !== accessToken) {
        return res.status(403).json({
            message: "Invalid token"
        });
    }

    res.json({
        questions: [
            {
                id: 1,
                type: "paragraph",
                question:
                    "Explain the concept of Object-Oriented Programming in detail. Discuss encapsulation, inheritance, polymorphism, and abstraction with suitable examples. Compare OOP with procedural programming and explain its advantages in large-scale software development."
            },
            {
                id: 2,
                type: "points",
                question:
                    "List and explain the SOLID principles of software engineering."
            }
        ]
    });
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});