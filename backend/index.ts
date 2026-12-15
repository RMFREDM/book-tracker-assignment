import express from "express";
import { PrismaClient } from "@prisma/client";

/* ---------- Creating the App ---------- */

// create an express app and prisma client instances
const app = express();
app.use(express.json());
const prisma = new PrismaClient();

/* ---------- User Endpoints ---------- */

// add a post endpoint that creates a new user
app.post("/signup", async (req, res) => {
	try {
		// access the request's body
		const body: { email: string; password: string } = req.body;
		if (!body) throw new Error("body missing");
		const { email, password } = body;

		// ensure required data exists
		if (!email) throw new Error("Email missing");
		if (!password) throw new Error("Password missing");

		// create the user
		await prisma.user.create({
			data: {
				email,
				password,
			},
		});

		res.status(200).json({ message: "User successfully created" });
	} catch (error) {
		console.log(error);
		res.status(400).json({
			message: `${error}`,
		});
	}
});

/* ---------- Book Endpoints ---------- */

// add a get endpoint at books that returns all of the current user's books
// NOTE: until the login process is created and this endpoint is subsequently updated, it will return all books in the database
app.get("/books", async (req, res) => {
	try {
		// retrieve the books
		const books = await prisma.book.findMany();

		// return all the books
		res.status(200).json({ books: books });
	} catch (error) {
		console.log(error);
		res.status(400).json({
			message: `${error}`,
		});
	}
});

/* ---------- Starting the app ---------- */

// begin listening on port 3000
app.listen(3000, () => {
	console.log("Server is running on http://localhost:3000");
});
