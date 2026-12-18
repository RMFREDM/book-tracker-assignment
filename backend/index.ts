import express from "express";
import { PrismaClient, Status } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import auth, { CustomRequest } from "./auth";

/* ---------- Creating the App ---------- */

// create an express app and prisma client instances
const app = express();
app.use(express.json());
const prisma = new PrismaClient();

/* ---------- User Endpoints ---------- */

// create a post endpoint that creates a new user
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

// create a post endpoint that logs a user in and returns a JSON Web Token (jwt)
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

// create a get endpoint that returns all of the current user's books
app.get("/books", auth, async (req: CustomRequest, res) => {
	try {
		// ensure the user is logged in
		const user = req.user;
		if (!user) throw new Error("Invalid login");

		// validate the status
		let status: Status | undefined;
		if (
			req.query.status === "TO_READ" ||
			req.query.status === "READING" ||
			req.query.status === "FINISHED"
		)
			status = req.query.status;

		// retrieve the user's books
		const books = await prisma.book.findMany({
			where: {
				userEmail: user.email,
				status,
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

// create an endpoint that allows for the creation of new books
app.post("/books", auth, async (req: CustomRequest, res) => {
	try {
		// ensure the user is logged in
		const user = req.user;
		if (!user) throw new Error("Invalid login");

		// access the request's body
		const body: {
			title: string;
			author: string;
			genre: string;
			status?: Status;
		} = req.body;
		if (!body) throw new Error("body missing");
		const { title, author, genre, status } = body;

		// ensure required data exists
		if (!title) throw new Error("Title is required");
		if (!author) throw new Error("Author is required");
		if (!genre) throw new Error("Genre is required");
		if (
			status &&
			status !== "TO_READ" &&
			status !== "READING" &&
			status !== "FINISHED"
		)
			throw new Error("Invalid status");

		// create the new book
		const createdBook = await prisma.book.create({
			data: {
				title,
				author,
				genre,
				status: status as Status,
				userEmail: user.email,
			},
			select: {
				id: true,
			},
		});

		// log the books creation
		res.status(200).json({
			message: `Successfully created book with id ${createdBook.id}`,
		});
	} catch (error) {
		console.log(error);
		res.status(400).json({
			message: `${error}`,
		});
	}
});

// create an endpoint that allows for the editing of books
app.put("/books/:id", auth, async (req: CustomRequest, res) => {
	try {
		// ensure the user is logged in
		const user = req.user;
		if (!user) throw new Error("Invalid login");

		// ensure the book id is valid and that the book belongs to the user
		const depricatedBook = await prisma.book.findUnique({
			where: { id: req.params.id as string },
		});
		if (!depricatedBook || user.email !== depricatedBook.userEmail)
			throw new Error("Invalid id");

		// access the request's body
		const body: {
			title: string;
			author: string;
			genre: string;
			status?: Status;
		} = req.body;
		if (!body) throw new Error("body missing");
		const { title, author, genre, status } = body;

		// ensure required data exists
		if (!title) throw new Error("Title is required");
		if (!author) throw new Error("Author is required");
		if (!genre) throw new Error("Genre is required");
		if (
			status &&
			status !== "TO_READ" &&
			status !== "READING" &&
			status !== "FINISHED"
		)
			throw new Error("Invalid status");

		// edit the book
		await prisma.book.update({
			where: {
				id: req.params.id as string,
			},
			data: {
				title,
				author,
				genre,
				status: status as Status,
			},
		});

		// log the books successful edit
		res.status(200).json({
			message: `Successfully edited the book`,
		});
	} catch (error) {
		console.log(error);
		res.status(400).json({
			message: `${error}`,
		});
	}
});

// create an endpoint that allows for the deletion of books
app.delete("/books/:id", auth, async (req: CustomRequest, res) => {
	try {
		// ensure the user is logged in
		const user = req.user;
		if (!user) throw new Error("Invalid login");

		// ensure the book id is valid and that the book belongs to the user
		const depricatedBook = await prisma.book.findUnique({
			where: { id: req.params.id as string },
		});
		if (!depricatedBook || user.email !== depricatedBook.userEmail)
			throw new Error("Invalid id");

		// delete the book
		await prisma.book.delete({
			where: {
				id: req.params.id as string,
			},
		});

		// log the books deletion
		res.status(200).json({
			message: `Successfully deleted the book`,
		});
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
