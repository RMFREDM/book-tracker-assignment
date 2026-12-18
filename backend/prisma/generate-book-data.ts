import { Prisma, Status } from "@prisma/client";
import { faker } from "@faker-js/faker";

/* ---------- Book Section ---------- */
type BookData = Omit<Prisma.BookCreateInput, "user">;

// create a function to randomly generate book data
export function generateBookData(): BookData {
	// return random data for a book
	return {
		title: faker.book.title(),
		author: faker.book.author(),
		genre: faker.book.genre(),
		status: faker.helpers.arrayElement(Object.values(Status)),
	};
}

// create a function to generate an array of book data
export function generateBooksData(): BookData[] {
	// define variables to hold a list of book data and the number of books to be created
	const booksData: BookData[] = [];
	const bookNumber: number = faker.number.int({
		min: 1,
		max: 3,
	});

	// run a for loop to create books
	for (let i = 0; i < bookNumber; i++) {
		let book = generateBookData();
		booksData.push(book);
	}

	// return the list of book data
	return booksData;
}

/* ---------- User Section ---------- */
// create a function to randomly generate user data
type UserData = Prisma.UserCreateInput;
export function generateUserData(): UserData {
	// return random data for a user
	return {
		email: faker.internet.email(),
		password: faker.internet.password(),
		books: {
			create: generateBooksData(),
		},
	};
}
