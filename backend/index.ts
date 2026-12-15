import express from "express";
import { PrismaClient } from "@prisma/client";

// create an express app and prisma client instances
const app = express();
const prisma = new PrismaClient();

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

// begin listening on port 3000
app.listen(3000, () => {
	console.log("Server is running on http://localhost:3000");
});
