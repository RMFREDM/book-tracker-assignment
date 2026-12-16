import express from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import auth, { CustomRequest } from "./auth";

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
		if (!email) throw new Error("Email is required");
		if (!password) throw new Error("Password is required");

		// hash the password and create the user
		const salt = await bcrypt.genSalt(8);
		const hashedPassword = await bcrypt.hash(password, salt);
		await prisma.user.create({
			data: {
				email,
				password: hashedPassword,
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

// add a post endpoint that logs a user in and returns a JSON Web Token (jwt)
app.post("/login", async (req, res) => {
	try {
		// access the request's body
		const body: { email: string; password: string } = req.body;
		if (!body) throw new Error("body missing");
		const { email, password } = body;

		// ensure required data exists
		if (!email) throw new Error("Email is required");
		if (!password) throw new Error("Password is required");

		// get the account associated with the email
		const existingUser = await prisma.user.findUnique({
			where: {
				email,
			},
		});
		if (!existingUser)
			throw new Error("Email is not associated with an account");

		// compare the passwords and create a jwt if they match
		const passwordsMatch = await bcrypt.compare(
			password,
			existingUser.password,
		);
		if (!passwordsMatch) throw new Error("Password is incorrect");

		const token = jwt.sign(
			{ id: existingUser.id, email },
			process.env.AUTH_SECRET as string,
		);

		// return the jwt
		res.status(200).json({
			message: "Successfully logged in",
			token,
		});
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
app.get("/books", auth, async (req: CustomRequest, res) => {
	try {
		// ensure the user is logged in
		const user = req.user;
		if (!user) throw new Error("Invalid login");

		// retrieve the user's books
		const books = await prisma.book.findMany({
			where: {
				userEmail: user.email,
			},
		});

		// return the books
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
