import { faker } from "@faker-js/faker";
import { PrismaClient } from "@prisma/client";
import { generateUserData } from "./generate-book-data";

const prisma = new PrismaClient();

// create the function to seed the database
async function main() {
	const numUsers = faker.number.int({ min: 2, max: 4 });

	for (let i = 0; i < numUsers; i++) {
		await prisma.user.create({
			data: generateUserData(),
		});
	}
}

// run the main function
main()
	.then(async () => {
		await prisma.$disconnect();
	})
	.catch(async (e) => {
		console.error(e);
		await prisma.$disconnect();
		process.exit(1);
	});
