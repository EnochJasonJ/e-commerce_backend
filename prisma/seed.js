const { PrismaClient } = require('../src/generated/prisma');
const prisma = new PrismaClient();

async function main() {
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const user1 = await prisma.user.create({
    data: {
      name: 'Alice Admin',
      email: 'admin@example.com',
      password: 'hashed_password_123',
      role: 'ADMIN',
      cart: { create: {} }
    }
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Bob Customer',
      email: 'bob@example.com',
      password: 'hashed_password_456',
      role: 'CUSTOMER',
      cart: { create: {} }
    }
  });

  const electronics = await prisma.category.create({
    data: { name: 'Electronics' }
  });

  const books = await prisma.category.create({
    data: { name: 'Books' }
  });

  const laptop = await prisma.product.create({
    data: {
      name: 'Gaming Laptop',
      description: 'High performance gaming laptop',
      price: 1200.50,
      stock: 10,
      categoryId: electronics.id
    }
  });

  const phone = await prisma.product.create({
    data: {
      name: 'Smartphone',
      description: 'Latest model smartphone',
      price: 799.99,
      stock: 25,
      categoryId: electronics.id
    }
  });

  const order1 = await prisma.order.create({
    data: {
      userId: user2.id,
      totalAmount: 1200.50,
      status: 'PAID',
      orderItems: {
        create: {
          productId: laptop.id,
          quantity: 1,
          price: 1200.50
        }
      }
    }
  });

  await prisma.review.create({
    data: {
      comment: 'Amazing laptop, very fast!',
      rating: 5.0,
      userId: user2.id,
      productId: laptop.id
    }
  });

  console.log('Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });