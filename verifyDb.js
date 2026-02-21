import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';

console.log("Seeding fresh NeonDB...");

const baseUrl = 'http://localhost:5000/api';

try {
    // 1. Create User
    console.log("Creating Admin User...");
    const userResult = execSync(`curl -s -X POST -H "Content-Type: application/json" -d "{\\"firstName\\":\\"Admin\\",\\"lastName\\":\\"User\\",\\"email\\":\\"admin@example.com\\",\\"password\\":\\"123456\\"}" ${baseUrl}/users`).toString();
    const userData = JSON.parse(userResult);
    console.log("Admin User Created:", userData.email);

    const token = userData.token;

    // 2. Make User Admin (Direct DB manipulation for testing script)
    console.log("Setting Admin Flag...");
    const prisma = new PrismaClient();

    // Wrapped in async IIFE
    (async () => {
        await prisma.user.update({
            where: { email: 'admin@example.com' },
            data: { isAdmin: true }
        });
        console.log("Admin Flag Set!");

        // 3. Create initial product via Admin token
        console.log("Creating Sample Product...");
        const productResult = execSync(`curl -s -X POST -H "Authorization: Bearer ${token}" ${baseUrl}/products`).toString();
        const productData = JSON.parse(productResult);

        // Update product to be realistic
        await prisma.product.update({
            where: { id: productData.id || productData._id },
            data: {
                name: "Premium Wireless Headphones",
                price: 299.99,
                image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80",
                brand: "AudioTech",
                category: "Electronics",
                countInStock: 50,
                rating: 4.8,
                numReviews: 12,
                description: "High-quality wireless headphones with noise cancellation."
            }
        });
        console.log("Product Seeded Successfully!");
        console.log("NeonDB verification complete.");
        process.exit(0);

    })();

} catch (e) {
    console.error("Verification script failed:", e.message);
}
